
// src/app/ecommerce-portal/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Tag, Eye, PlusCircle, IndianRupee, Search, Loader2 } from "lucide-react"; 
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";

const sampleTrucksForSale = [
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

export default function EcommercePortalPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  useEffect(() => {
    const currentUserString = localStorage.getItem('truckNetCurrentUser');
    if (!currentUserString) {
      router.push('/login');
    } else {
      // Any logged-in user can access this portal
      setIsLoadingAuth(false);
    }
  }, [router]);

  const handleViewDetails = (truckName: string) => {
    toast({
      title: "View Details",
      description: `Viewing details for ${truckName}. (Feature coming soon)`,
    });
  };

  const handleListTruck = () => {
    toast({
      title: "List Your Vehicle",
      description: "The 'List Your Vehicle' feature is coming soon!",
    });
  };

  if (isLoadingAuth) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="ml-2">Loading Vehicle Finder...</p>
      </div>
    );
  }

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
          <Button onClick={handleListTruck} size="lg">
            <Tag className="mr-2 h-5 w-5" /> List Your Vehicle
          </Button>
        </CardContent>
      </Card>

      <div>
        <h2 className="text-2xl font-semibold text-foreground mb-6">Vehicles For Sale</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {sampleTrucksForSale.map((truck) => (
            <Card key={truck.id} className="flex flex-col overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-300 rounded-xl border-border hover:border-primary/50">
              <CardHeader className="p-0 relative aspect-video w-full">
                <Image
                  src={truck.image}
                  alt={`Image of ${truck.name}`}
                  layout="fill"
                  objectFit="cover"
                  data-ai-hint={truck.dataAiHint}
                  className="rounded-t-xl"
                />
              </CardHeader>
              <CardContent className="p-4 flex-grow">
                <CardTitle className="text-lg mb-1 text-primary">{truck.name}</CardTitle>
                <p className="text-sm text-muted-foreground mb-1">Year: {truck.year}</p>
                <p className="text-sm text-muted-foreground mb-2">Mileage: {truck.mileage}</p>
                <div className="mb-3">
                  {truck.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="mr-1 mb-1">{tag}</Badge>
                  ))}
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
      </div>
    </div>
  );
}
