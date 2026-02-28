import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppLayout } from "@/components/layout/app-layout";
import Dashboard from "@/pages/dashboard";
import PgsPage from "@/pages/pgs/index";
import PgDetailsPage from "@/pages/pgs/[id]";
import TenantsPage from "@/pages/tenants/index";
import PaymentsPage from "@/pages/payments/index";

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/pgs" component={PgsPage} />
        <Route path="/pgs/:id" component={PgDetailsPage} />
        <Route path="/tenants" component={TenantsPage} />
        <Route path="/payments" component={PaymentsPage} />
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
