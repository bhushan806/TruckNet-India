// src/app/driver-portal/earnings/page.tsx
"use client";

import React, { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, BadgeIndianRupee, TrendingUp, Download, CalendarClock, ListFilter } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from '@/components/ui/skeleton';
import {
  ChartContainer,
  ChartTooltip as ShadChartTooltip,
  ChartTooltipContent as ShadChartTooltipContent,
  ChartLegend as ShadChartLegend,
  ChartLegendContent as ShadChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";

const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });

const driverEarningsSummary = {
  totalEarned: "₹3,45,600",
  currentMonthEarnings: "₹52,000",
  lastPaymentAmount: "₹25,000",
  lastPaymentDate: "2024-07-15",
  nextPaymentDate: "2024-08-01",
};

const earningsHistoryData = [
  { month: "Mar '24", earnings: 48000 },
  { month: "Apr '24", earnings: 51000 },
  { month: "May '24", earnings: 49500 },
  { month: "Jun '24", earnings: 53200 },
  { month: "Jul '24", earnings: 52000 },
];

const earningsChartConfig = {
  earnings: { label: "Earnings (₹)", color: "hsl(var(--chart-1))" },
} satisfies ChartConfig;

const sampleTransactions = [
  { id: "PAY001", date: "2024-07-15", description: "Payment for June Trips", type: "Credit", amount: "₹25,000" },
  { id: "DED001", date: "2024-07-10", description: "Toll Pass Recharge", type: "Debit", amount: "₹1,500" },
  { id: "BON001", date: "2024-07-05", description: "Safety Bonus - Q2", type: "Credit", amount: "₹5,000" },
  { id: "PAY002", date: "2024-07-01", description: "Trip MUM-DEL-00120 Payment", type: "Credit", amount: "₹12,000" },
  { id: "REI001", date: "2024-06-28", description: "Fuel Reimbursement", type: "Credit", amount: "₹3,200" },
];

const ChartSkeleton = () => <Skeleton className="h-[300px] w-full" />;

export default function EarningsDetailsPage() {
  const { toast } = useToast();

  const handleDownloadStatement = (period: string) => {
    toast({
      title: "Download Statement",
      description: `Downloading ${period} statement - Feature coming soon!`,
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/driver-portal">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Driver Portal
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4 flex items-center gap-2">
            <BadgeIndianRupee className="h-8 w-8" /> My Earnings Details
          </h1>
          <p className="text-muted-foreground">
            Track your payments, deductions, and overall earnings.
          </p>
        </div>
         <Button variant="outline" onClick={() => toast({title: "Filter earnings by date or type - Coming soon!"})}>
            <ListFilter className="mr-2 h-4 w-4" /> Filter
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Earned (YTD)</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{driverEarningsSummary.totalEarned}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Current Month Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{driverEarningsSummary.currentMonthEarnings}</p>
          </CardContent>
        </Card>
        <Card className="md:col-span-2 lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Last Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{driverEarningsSummary.lastPaymentAmount}</p>
            <p className="text-sm text-muted-foreground">On: {driverEarningsSummary.lastPaymentDate}</p>
             <p className="text-sm text-muted-foreground mt-1">Next Expected: {driverEarningsSummary.nextPaymentDate}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><TrendingUp className="h-6 w-6 text-accent" />Earnings Trend (Last 5 Months)</CardTitle>
          <CardDescription>Visual overview of your monthly earnings.</CardDescription>
        </CardHeader>
        <CardContent className="pr-0 pt-4">
          <Suspense fallback={<ChartSkeleton />}>
            <ChartContainer config={earningsChartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={earningsHistoryData} margin={{ top: 5, right: 20, bottom: 20, left: 5 }}>
                  <CartesianGrid vertical={false} strokeDasharray="3 3" />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                  <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tickLine={false} axisLine={false} tickMargin={10} />
                  <Tooltip
                    content={
                      <ShadChartTooltipContent
                        indicator="dashed"
                        formatter={(value) => `₹${Number(value).toLocaleString()}`}
                      />
                    }
                  />
                  <Legend content={<ShadChartLegendContent />} />
                  <Bar dataKey="earnings" fill="var(--color-earnings)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </Suspense>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <div>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Detailed log of your earnings and deductions.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={() => handleDownloadStatement("Last 30 Days")}>
                <Download className="mr-2 h-4 w-4" /> Download Statement
            </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sampleTransactions.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium flex items-center gap-1.5"> <CalendarClock className="h-4 w-4 text-muted-foreground"/> {transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      transaction.type === "Credit" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {transaction.type}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-semibold">{transaction.amount}</TableCell>
                </TableRow>
              ))}
               {sampleTransactions.length === 0 && (
                 <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground py-10">
                        No transactions found for the selected period.
                    </TableCell>
                 </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
