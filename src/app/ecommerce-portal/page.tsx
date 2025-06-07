
// src/app/ecommerce-portal/page.tsx
"use client";

import React,
{
  useState,
  useEffect
} from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  PlusCircle,
  IndianRupee,
  Search,
  Truck as TruckIcon,
  Tag
} from "lucide-react";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Textarea } from "@/components/ui/textarea";

const TRUCK_STORAGE_KEY = "truckNetMarketplaceVehicles";

const initialSampleTrucks = [
  {
    id: "TRK001",
    name: "BharatBenz 5528TT",
    year: 2022,
    price: "35,00,000",
    mileage: "50,000 km",
    image: "https://placehold.co/600x400.png",
    dataAiHint: "blue semi-trailer truck",
    tags: ["Heavy Duty", "Long Haul", "BS6"]
  },
  {
    id: "TRK002",
    name: "Tata Signa 4825.TK",
    year: 2021,
    price: "32,50,000",
    mileage: "75,000 km",
    image: "https://placehold.co/600x400.png",
    dataAiHint: "red tipper truck",
    tags: ["Tipper", "Construction", "Reliable"]
  },
  {
    id: "TRK003",
    name: "Ashok Leyland Ecomet 1615HE",
    year: 2023,
    price: "22,00,000",
    mileage: "20,000 km",
    image: "https://placehold.co/600x400.png",
    dataAiHint: "white cargo truck",
    tags: ["City Logistics", "Fuel Efficient", "New Model"]
  },
  {
    id: "TRK004",
    name: "Mahindra Blazo X 28",
    year: 2020,
    price: "28,00,000",
    mileage: "1,10,000 km",
    image: "https://placehold.co/600x400.png",
    dataAiHint: "orange semi truck",
    tags: ["Fleet Favorite", "High Mileage", "Durable"]
  },
];

interface Truck {
  id: string;
  name: string;
  year: number;
  price: string;
  mileage: string;
  image: string;
  dataAiHint: string;
  tags: string[];
}

const listTruckSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  year: z.coerce.number().min(1980, "Year must be 1980 or newer").max(new Date().getFullYear() + 1, `Year cannot be in the far future`),
  price: z.string().min(1, "Price is required"),
  mileage: z.string().min(1, "Mileage is required"),
  image: z.string().url("Must be a valid URL (e.g., https://example.com/image.png)").optional().or(z.literal('')),
  dataAiHint: z.string().optional(),
  tags: z.string().optional(), // Comma-separated
});

type ListTruckFormValues = z.infer<typeof listTruckSchema>;

const isValidImageUrl = (urlInput: any): string | null => {
  if (typeof urlInput !== 'string' || urlInput.trim() === '') {
    return null;
  }
  const url = urlInput.trim();
  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== 'http:' && parsedUrl.protocol !== 'https:') {
      return null;
    }
    if (!parsedUrl.hostname) { // Ensure hostname is present
        return null;
    }
    return url; // Return the original valid, trimmed URL
  } catch (e) {
    // URL constructor throws if malformed (e.g., "htttps: \image.jpg")
    return null;
  }
};

export default function EcommercePortalPage() {
  const { toast } = useToast();
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [isListVehicleDialogOpen, setIsListVehicleDialogOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ListTruckFormValues>({
    resolver: zodResolver(listTruckSchema),
    defaultValues: {
      name: "",
      year: new Date().getFullYear(),
      price: "",
      mileage: "",
      image: "",
      dataAiHint: "",
      tags: "",
    }
  });

  useEffect(() => {
    const storedTrucks = localStorage.getItem(TRUCK_STORAGE_KEY);
    let loadedTrucks: Truck[] = [];
    const placeholderImage = "https://placehold.co/600x400.png";

    if (storedTrucks) {
      try {
        const parsedItems = JSON.parse(storedTrucks);
        if (Array.isArray(parsedItems)) {
          loadedTrucks = parsedItems.reduce((acc: Truck[], item: any) => {
            if (item && typeof item.id === 'string' && typeof item.name === 'string') {
              const validatedImage = isValidImageUrl(item.image);
              acc.push({
                id: item.id,
                name: item.name,
                year: typeof item.year === 'number' ? item.year : new Date().getFullYear(),
                price: typeof item.price === 'string' ? item.price : "0",
                mileage: typeof item.mileage === 'string' ? item.mileage : "0 km",
                image: validatedImage || placeholderImage,
                dataAiHint: typeof item.dataAiHint === 'string' ? item.dataAiHint : "truck vehicle",
                tags: Array.isArray(item.tags) ? item.tags.filter((tag: any) => typeof tag === 'string') : [],
              });
            }
            return acc;
          }, []);

          // If all items from localStorage were invalid and initial samples exist, use initial samples.
          if (parsedItems.length > 0 && loadedTrucks.length === 0 && initialSampleTrucks.length > 0) {
            loadedTrucks = initialSampleTrucks.map(truck => ({
              ...truck,
              image: isValidImageUrl(truck.image) || placeholderImage
            }));
            localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(loadedTrucks));
          } else if (loadedTrucks.length === 0 && initialSampleTrucks.length > 0) {
            // If localStorage was empty or contained nothing valid, and we have initial samples.
            loadedTrucks = initialSampleTrucks.map(truck => ({
              ...truck,
              image: isValidImageUrl(truck.image) || placeholderImage
            }));
            localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(loadedTrucks));
          }

        } else { // storedTrucks content was not an array
          loadedTrucks = initialSampleTrucks.map(truck => ({
            ...truck,
            image: isValidImageUrl(truck.image) || placeholderImage
          }));
          localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(loadedTrucks));
        }
      } catch (e) { // JSON.parse failed or other error during processing
        console.error("Failed to parse or process trucks from localStorage, resetting to defaults.", e);
        loadedTrucks = initialSampleTrucks.map(truck => ({
            ...truck,
            image: isValidImageUrl(truck.image) || placeholderImage
          }));
        localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(loadedTrucks));
      }
    } else { // No storedTrucks in localStorage
      loadedTrucks = initialSampleTrucks.map(truck => ({
            ...truck,
            image: isValidImageUrl(truck.image) || placeholderImage
          }));
      localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(loadedTrucks));
    }
    setTrucks(loadedTrucks);
  }, []);

  const handleViewDetails = (truckName: string) => {
    toast({
      title: "View Details",
      description: `Viewing details for ${truckName}. (Full details view coming soon)`,
    });
  };

  const onListTruckSubmit: SubmitHandler<ListTruckFormValues> = (data) => {
    const validatedImage = isValidImageUrl(data.image);
    const newTruck: Truck = {
      id: `TRK${Date.now()}`,
      name: data.name,
      year: data.year,
      price: data.price,
      mileage: data.mileage,
      image: validatedImage || "https://placehold.co/600x400.png",
      dataAiHint: data.dataAiHint || "truck vehicle",
      tags: data.tags ? data.tags.split(",").map(tag => tag.trim()).filter(tag => tag) : [],
    };

    const updatedTrucks = [...trucks, newTruck];
    setTrucks(updatedTrucks);
    localStorage.setItem(TRUCK_STORAGE_KEY, JSON.stringify(updatedTrucks));
    toast({
      title: "Vehicle Listed!",
      description: `${data.name} has been successfully listed for sale.`,
    });
    reset();
    setIsListVehicleDialogOpen(false);
  };

  return (
    <div className="space-y-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-primary flex items-center gap-2">
          <Search className="h-8 w-8" />
          Find Your Vehicle
        </h1>
        <p className="text-muted-foreground mt-1">
          Buy and sell new or used trucks. Discover the perfect vehicle for your needs.
        </p>
      </header>

      <Dialog open={isListVehicleDialogOpen} onOpenChange={setIsListVehicleDialogOpen}>
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-accent">
              <PlusCircle className="h-6 w-6" />
              Sell Your Vehicle
            </CardTitle>
            <CardDescription>
              Have a truck or vehicle to sell? List it here and reach thousands of potential buyers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Our platform makes it easy to list your vehicle, set your price, and connect with interested parties.
            </p>
            <DialogTrigger asChild>
              <Button size="lg" className="w-full sm:w-auto">
                <Tag className="mr-2 h-5 w-5" /> List Your Vehicle
              </Button>
            </DialogTrigger>
          </CardContent>
        </Card>
        <DialogContent className="sm:max-w-[525px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><TruckIcon className="h-6 w-6"/>List Your Vehicle</DialogTitle>
            <DialogDescription>
              Fill in the details below to list your truck or vehicle for sale.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onListTruckSubmit)}>
            <div className="grid gap-4 py-4 max-h-[70vh] overflow-y-auto pr-2">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="name" className="text-right col-span-1">Name</Label>
                <div className="col-span-3">
                  <Input id="name" {...register("name")} placeholder="e.g., BharatBenz 5528TT" />
                  {errors.name && <p className="text-destructive text-xs mt-1">{errors.name.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="year" className="text-right col-span-1">Year</Label>
                <div className="col-span-3">
                  <Input id="year" type="number" {...register("year")} placeholder="e.g., 2022" />
                  {errors.year && <p className="text-destructive text-xs mt-1">{errors.year.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="price" className="text-right col-span-1">Price (₹)</Label>
                <div className="col-span-3">
                  <Input id="price" {...register("price")} placeholder="e.g., 35,00,000" />
                  {errors.price && <p className="text-destructive text-xs mt-1">{errors.price.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="mileage" className="text-right col-span-1">Mileage</Label>
                <div className="col-span-3">
                  <Input id="mileage" {...register("mileage")} placeholder="e.g., 50,000 km" />
                  {errors.mileage && <p className="text-destructive text-xs mt-1">{errors.mileage.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="image" className="text-right col-span-1">Image URL</Label>
                <div className="col-span-3">
                  <Input id="image" {...register("image")} placeholder="https://placehold.co/600x400.png" />
                  {errors.image && <p className="text-destructive text-xs mt-1">{errors.image.message}</p>}
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="dataAiHint" className="text-right col-span-1">AI Hint</Label>
                <div className="col-span-3">
                  <Input id="dataAiHint" {...register("dataAiHint")} placeholder="e.g., blue truck" />
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="tags" className="text-right col-span-1">Tags</Label>
                <div className="col-span-3">
                  <Textarea id="tags" {...register("tags")} placeholder="e.g., Heavy Duty, Long Haul, BS6 (comma-separated)" />
                  <p className="text-xs text-muted-foreground mt-1">Comma-separated values.</p>
                </div>
              </div>
            </div>
            <DialogFooter className="mt-4 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => { setIsListVehicleDialogOpen(false); reset(); }}>Cancel</Button>
              <Button type="submit">List Vehicle</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-6">Vehicles For Sale</h2>
        {trucks.length === 0 ? (
          <p className="text-muted-foreground text-center py-10">No vehicles currently listed. Be the first to add one!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {trucks.map((truck) => (
              <Card key={truck.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl border-border hover:border-primary/50">
                <CardHeader className="p-0 relative aspect-video w-full">
                  <Image
                    src={truck.image || "https://placehold.co/600x400.png"}
                    alt={`Image of ${truck.name}`}
                    fill
                    style={{ objectFit: 'cover' }}
                    data-ai-hint={truck.dataAiHint}
                    className="rounded-t-xl"
                    onError={(e) => {
                      // Ensure target is an HTMLImageElement and src is writable
                      const target = e.currentTarget as HTMLImageElement;
                      if (target.src !== "https://placehold.co/600x400.png") {
                        target.src = "https://placehold.co/600x400.png";
                        target.srcset = ""; 
                      }
                    }}
                  />
                </CardHeader>
                <CardContent className="p-4 flex-grow">
                  <CardTitle className="text-lg mb-1 text-primary">{truck.name}</CardTitle>
                  <p className="text-sm text-muted-foreground mb-1">Year: {truck.year}</p>
                  <p className="text-sm text-muted-foreground mb-2">Mileage: {truck.mileage}</p>
                  <div className="mb-3 min-h-[20px]">
                    {truck.tags && truck.tags.length > 0 ? truck.tags.map(tag => (
                      <Badge key={tag} variant="secondary" className="mr-1 mb-1">{tag}</Badge>
                    )) : <p className="text-xs text-muted-foreground italic">No tags</p>}
                  </div>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex flex-col items-start space-y-2 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
                  <p className="text-xl font-bold text-accent flex items-center">
                    <IndianRupee className="h-5 w-5 mr-1" />{truck.price}
                  </p>
                  <Button variant="outline" onClick={() => handleViewDetails(truck.name)}>
                    <Eye className="mr-2 h-4 w-4" /> View Details
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

