// src/app/fleet-dashboard/financial-reports/page.tsx
"use client";

import React, { Suspense } from "react";
import dynamic from 'next/dynamic';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, DollarSign, TrendingUp, TrendingDown, ListFilter, BarChart3 as BarChartIcon, PieChart as PieChartIcon } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip as ShadChartTooltip, // Renamed to avoid conflict
  ChartTooltipContent as ShadChartTooltipContent, // Renamed to avoid conflict
  ChartLegend as ShadChartLegend, // Renamed to avoid conflict
  ChartLegendContent as ShadChartLegendContent, // Renamed to avoid conflict
  type ChartConfig,
} from "@/components/ui/chart";

const BarChart = dynamic(() => import('recharts').then(mod => mod.BarChart), { ssr: false });
const Bar = dynamic(() => import('recharts').then(mod => mod.Bar), { ssr: false });
const PieChart = dynamic(() => import('recharts').then(mod => mod.PieChart), { ssr: false });
const Pie = dynamic(() => import('recharts').then(mod => mod.Pie), { ssr: false });
const Cell = dynamic(() => import('recharts').then(mod => mod.Cell), { ssr: false });
const XAxis = dynamic(() => import('recharts').then(mod => mod.XAxis), { ssr: false });
const YAxis = dynamic(() => import('recharts').then(mod => mod.YAxis), { ssr: false });
const CartesianGrid = dynamic(() => import('recharts').then(mod => mod.CartesianGrid), { ssr: false });
const Tooltip = dynamic(() => import('recharts').then(mod => mod.Tooltip), { ssr: false });
const Legend = dynamic(() => import('recharts').then(mod => mod.Legend), { ssr: false });
const ResponsiveContainer = dynamic(() => import('recharts').then(mod => mod.ResponsiveContainer), { ssr: false });

const monthlyRevenueData = [
  { month: "Jan", revenue: 85000, expenses: 50000 },
  { month: "Feb", revenue: 92000, expenses: 55000 },
  { month: "Mar", revenue: 110000, expenses: 60000 },
  { month: "Apr", revenue: 105000, expenses: 62000 },
  { month: "May", revenue: 120000, expenses: 65000 },
  { month: "Jun", revenue: 135000, expenses: 70000 },
];

const revenueChartConfig = {
  revenue: { label: "Revenue (₹)", color: "hsl(var(--chart-1))" },
  expenses: { label: "Expenses (₹)", color: "hsl(var(--chart-2))" },
} satisfies ChartConfig;

const expenseBreakdownData = [
  { name: "Fuel", value: 45000, color: "hsl(var(--chart-1))" },
  { name: "Maintenance", value: 15000, color: "hsl(var(--chart-2))" },
  { name: "Salaries", value: 25000, color: "hsl(var(--chart-3))" },
  { name: "Tolls & Permits", value: 8000, color: "hsl(var(--chart-4))" },
  { name: "Other", value: 7000, color: "hsl(var(--chart-5))" },
];

const expenseChartConfig = {
  value: { label: "Amount (₹)" },
  Fuel: { label: "Fuel", color: "hsl(var(--chart-1))" },
  Maintenance: { label: "Maintenance", color: "hsl(var(--chart-2))" },
  Salaries: { label: "Salaries", color: "hsl(var(--chart-3))" },
  "Tolls & Permits": { label: "Tolls & Permits", color: "hsl(var(--chart-4))" },
  Other: { label: "Other", color: "hsl(var(--chart-5))" },
} satisfies ChartConfig;


const keyFinancialMetrics = {
  totalRevenue: "₹6,47,000",
  totalExpenses: "₹3,62,000",
  grossProfit: "₹2,85,000",
  netProfit: "₹2,13,750 (Assuming 25% tax on Gross Profit)",
  grossProfitMargin: "44.05%",
  netProfitMargin: "33.04%",
  averageRevenuePerTrip: "₹12,940 (Based on 50 trips)",
};

const recentTransactionsData = [
  { id: "TXN001", date: "2024-06-28", description: "Fuel Purchase - IOCL Pump", type: "Expense", amount: "₹8,500", status: "Completed" },
  { id: "TXN002", date: "2024-06-27", description: "Payment from Alpha Logistics", type: "Revenue", amount: "₹45,000", status: "Completed" },
  { id: "TXN003", date: "2024-06-26", description: "Driver Salary - Ramesh K.", type: "Expense", amount: "₹22,000", status: "Paid" },
  { id: "TXN004", date: "2024-06-25", description: "Vehicle Maintenance - TN-001", type: "Expense", amount: "₹5,200", status: "Completed" },
  { id: "TXN005", date: "2024-06-25", description: "Toll Charges - NH48", type: "Expense", amount: "₹1,250", status: "Paid" },
  { id: "TXN006", date: "2024-06-23", description: "Payment from Beta Corp", type: "Revenue", amount: "₹30,000", status: "Pending" },
];

const ChartSkeleton = ({ className }: { className?: string }) => <Skeleton className={cn("h-[350px] w-full", className)} />;


export default function FinancialReportsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/fleet-dashboard">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-primary mt-4">Financial Reports</h1>
          <p className="text-muted-foreground">
            Detailed overview of your fleet's financial performance.
          </p>
        </div>
        <Button variant="outline">
          <ListFilter className="mr-2 h-4 w-4" /> Filter Reports
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><BarChartIcon className="h-6 w-6 text-accent" />Monthly Revenue & Expenses</CardTitle>
            <CardDescription>Comparison of revenue and expenses over the past 6 months.</CardDescription>
          </CardHeader>
          <CardContent className="pr-0 pt-4">
            <Suspense fallback={<ChartSkeleton />}>
              <ChartContainer config={revenueChartConfig} className="h-[350px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenueData} margin={{ top: 5, right: 20, bottom: 20, left: 5 }}>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={10} />
                    <YAxis tickFormatter={(value) => `₹${value / 1000}k`} tickLine={false} axisLine={false} tickMargin={10} />
                    <Tooltip
                      content={
                        <ShadChartTooltipContent
                          indicator="dashed"
                          formatter={(value, name) => `${name.charAt(0).toUpperCase() + name.slice(1)}: ₹${Number(value).toLocaleString()}`}
                        />
                      }
                    />
                    <Legend content={<ShadChartLegendContent />} />
                    <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="expenses" fill="var(--color-expenses)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            </Suspense>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><PieChartIcon className="h-6 w-6 text-accent" />Expense Breakdown</CardTitle>
            <CardDescription>Distribution of operational expenses by category for the current period.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center pt-4">
            <Suspense fallback={<ChartSkeleton className="h-[350px] w-[350px] aspect-square" />}>
              <ChartContainer config={expenseChartConfig} className="h-[350px] w-[350px] aspect-square">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart accessibilityLayer>
                    <Tooltip
                      content={
                        <ShadChartTooltipContent
                          nameKey="name"
                          formatter={(value, name, item) => `${item.payload.name}: ₹${Number(value).toLocaleString()}`}
                        />
                      }
                    />
                     <Pie data={expenseBreakdownData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={120} labelLine={false}
                       label={({ percent, name }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                     >
                      {expenseBreakdownData.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={entry.color} stroke={entry.color} />
                      ))}
                    </Pie>
                    <ShadChartLegend content={<ShadChartLegendContent nameKey="name" />} className="flex items-center justify-center [&>div]:gap-1.5 [&>div]:flex-wrap" />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            </Suspense>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><DollarSign className="h-6 w-6 text-accent" />Key Financial Metrics</CardTitle>
          <CardDescription>Summary of important financial indicators for the fleet.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Object.entries(keyFinancialMetrics).map(([key, value]) => (
            <div key={key} className="p-4 bg-muted/50 rounded-lg border">
              <p className="text-sm font-medium text-muted-foreground capitalize">
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </p>
              <p className="text-xl font-semibold text-foreground">{value}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><TrendingUp className="h-6 w-6 text-accent" />Recent Transactions</CardTitle>
          <CardDescription>A log of the latest financial activities.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount (₹)</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentTransactionsData.map((transaction) => (
                <TableRow key={transaction.id}>
                  <TableCell className="font-medium">{transaction.id}</TableCell>
                  <TableCell>{transaction.date}</TableCell>
                  <TableCell>{transaction.description}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      transaction.type === "Revenue" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {transaction.type}
                    </span>
                  </TableCell>
                  <TableCell className="font-semibold">{transaction.amount}</TableCell>
                  <TableCell>
                     <span className={`px-2 py-0.5 text-xs font-medium rounded-full ${
                        transaction.status === "Completed" ? "bg-green-100 text-green-700" :
                        transaction.status === "Paid" ? "bg-blue-100 text-blue-700" :
                        "bg-yellow-100 text-yellow-700"
                      }`}>
                      {transaction.status}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
