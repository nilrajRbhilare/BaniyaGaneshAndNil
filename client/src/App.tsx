import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppProvider } from "@/lib/store";
import NotFound from "@/pages/not-found";
import AppShell from "@/components/layout/AppShell";
import Dashboard from "@/pages/dashboard";
import Invoices from "@/pages/invoices";
import InvoiceCreate from "@/pages/invoice-create";
import InvoiceImport from "@/pages/invoice-import";
import Estimates from "@/pages/estimates";
import Customers from "@/pages/customers";
import CustomerCreate from "@/pages/customer-create";
import Products from "@/pages/products";
import ProductCreate from "@/pages/products-create";
import Reports from "@/pages/reports";
import Settings from "@/pages/settings";
import Support from "@/pages/support";
import Vendors from "@/pages/vendors";
import Expenses from "@/pages/expenses";
import PurchaseOrders from "@/pages/purchase-orders";
import Bills from "@/pages/bills";
import PaymentsMade from "@/pages/payments-made";
import VendorCredits from "@/pages/vendor-credits";
import TimeTracking from "@/pages/time-tracking";
import Banking from "@/pages/banking";
import FilingCompliance from "@/pages/filing-compliance";
import Accountant from "@/pages/accountant";
import Documents from "@/pages/documents";

function Router() {
  return (
    <AppShell>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/invoices" component={Invoices} />
        <Route path="/invoices/new" component={InvoiceCreate} />
        <Route path="/invoices/import" component={InvoiceImport} />
        <Route path="/estimates" component={Estimates} />
        <Route path="/customers" component={Customers} />
        <Route path="/customers/new" component={CustomerCreate} />
        <Route path="/products" component={Products} />
        <Route path="/products/new" component={ProductCreate} />
        <Route path="/reports" component={Reports} />
        <Route path="/settings" component={Settings} />
        <Route path="/support" component={Support} />
        <Route path="/vendors" component={Vendors} />
        <Route path="/expenses" component={Expenses} />
        <Route path="/purchase-orders" component={PurchaseOrders} />
        <Route path="/bills" component={Bills} />
        <Route path="/payments-made" component={PaymentsMade} />
        <Route path="/vendor-credits" component={VendorCredits} />
        <Route path="/time-tracking" component={TimeTracking} />
        <Route path="/banking" component={Banking} />
        <Route path="/filing-compliance" component={FilingCompliance} />
        <Route path="/accountant" component={Accountant} />
        <Route path="/documents" component={Documents} />
        <Route component={NotFound} />
      </Switch>
    </AppShell>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AppProvider>
    </QueryClientProvider>
  );
}

export default App;
