import { Building, Users, Wallet, AlertCircle, Clock, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useDashboardSummary } from "@/hooks/use-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: summary, isLoading } = useDashboardSummary();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <Skeleton className="h-10 w-48 mb-2" />
          <Skeleton className="h-5 w-64" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Properties",
      value: summary?.totalPgs || 0,
      icon: Building,
      description: "Active PGs managed",
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Active Tenants",
      value: summary?.totalActiveTenants || 0,
      icon: Users,
      description: "Currently occupying rooms",
      color: "text-indigo-500",
      bg: "bg-indigo-500/10",
    },
    {
      title: "Expected Revenue",
      value: formatCurrency(summary?.expectedRevenue || 0),
      icon: Wallet,
      description: "For current month",
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Collected Revenue",
      value: formatCurrency(summary?.collectedRevenue || 0),
      icon: CheckCircle2,
      description: "Received this month",
      color: "text-teal-500",
      bg: "bg-teal-500/10",
    },
    {
      title: "Pending Amount",
      value: formatCurrency(summary?.pendingAmount || 0),
      icon: Clock,
      description: "Yet to be collected",
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
    {
      title: "Late Payments",
      value: summary?.latePaymentsCount || 0,
      icon: AlertCircle,
      description: "Overdue from tenants",
      color: "text-rose-500",
      bg: "bg-rose-500/10",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your properties and collections.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat, index) => (
          <Card key={index} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.title}
              </CardTitle>
              <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                <stat.icon className="h-4 w-4" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {stat.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="mt-8 rounded-2xl bg-primary/5 border border-primary/10 p-6 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-primary">Automated Reminders Active</h3>
          <p className="text-sm text-muted-foreground mt-1">WhatsApp reminders are scheduled for tenants with due payments.</p>
        </div>
        <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
          <CheckCircle2 className="h-5 w-5 text-primary" />
        </div>
      </div>
    </div>
  );
}
