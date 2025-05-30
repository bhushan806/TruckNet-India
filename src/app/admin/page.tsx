// src/app/admin/page.tsx
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCog, Settings2, BarChart3, FileSpreadsheet } from "lucide-react";

export default function AdminPanelPage() {
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-primary">Admin Panel</h1>
      <p className="text-muted-foreground">
        Manage users, system settings, and generate reports.
      </p>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCog className="h-6 w-6 text-accent" />
              User Management
            </CardTitle>
            <CardDescription>Add, edit, or remove user accounts.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">150 Active Users</p>
            <Button variant="outline" size="sm" className="mt-2">Manage Users</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-6 w-6 text-accent" />
              System Settings
            </CardTitle>
            <CardDescription>Configure application parameters.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">API Keys & Integrations</p>
            <Button variant="outline" size="sm" className="mt-2">Configure Settings</Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-6 w-6 text-accent" />
              Analytics & Reports
            </CardTitle>
            <CardDescription>View system-wide analytics data.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Monthly Growth: +15%</p>
            <Button variant="outline" size="sm" className="mt-2">View Reports</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-6 w-6 text-accent" />
              Data Export
            </CardTitle>
            <CardDescription>Export system data for analysis.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">Export User Data</p>
            <Button variant="outline" size="sm" className="mt-2">Export as CSV</Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>System Overview Chart</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="aspect-video w-full bg-muted rounded-md flex items-center justify-center">
             <p className="text-lg text-foreground">Admin Dashboard Chart (Placeholder)</p>
          </div>
           <p className="text-sm text-muted-foreground mt-2 text-center">Overall system health and usage statistics (Placeholder)</p>
        </CardContent>
      </Card>
    </div>
  );
}
