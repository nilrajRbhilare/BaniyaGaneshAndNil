import { Link, useLocation } from "wouter";
import {
  Home,
  Package,
  ShoppingCart,
  ShoppingBag,
  Clock,
  Building2,
  FileCheck,
  UserCog,
  BarChart3,
  FolderOpen,
  ChevronRight,
  Menu,
  Settings as SettingsIcon,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({
    purchases: true,
  });

  const toggleMenu = (menu: string) => {
    setOpenMenus(prev => ({ ...prev, [menu]: !prev[menu] }));
  };

  const NavItem = ({ 
    href, 
    icon: Icon, 
    label, 
    active,
    indent = false 
  }: { 
    href: string; 
    icon?: any; 
    label: string; 
    active?: boolean;
    indent?: boolean;
  }) => {
    const isActive = active || location === href || location.startsWith(href + "/");
    return (
      <Link href={href}>
        <Button
          variant="ghost"
          className={cn(
            "w-full justify-start gap-3 font-medium transition-all duration-200 h-10",
            indent ? "pl-10" : "px-4",
            isActive
              ? "bg-indigo-50 text-indigo-700 font-semibold"
              : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          )}
        >
          {Icon && (
            <Icon className={cn(
              "h-4 w-4", 
              isActive ? "text-indigo-600" : "text-slate-400"
            )} />
          )}
          {label}
        </Button>
      </Link>
    );
  };

  const CollapsibleNavItem = ({ 
    id,
    icon: Icon, 
    label,
    children 
  }: { 
    id: string;
    icon: any; 
    label: string;
    children: React.ReactNode;
  }) => {
    const isOpen = openMenus[id] || false;
    
    return (
      <Collapsible open={isOpen} onOpenChange={() => toggleMenu(id)}>
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            className="w-full justify-start gap-3 font-medium transition-all duration-200 px-4 h-10 text-slate-600 hover:text-slate-900 hover:bg-slate-50"
          >
            <ChevronRight className={cn(
              "h-3 w-3 text-slate-400 transition-transform duration-200",
              isOpen && "rotate-90"
            )} />
            <Icon className="h-4 w-4 text-slate-400" />
            {label}
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className="space-y-0.5 mt-0.5">
          {children}
        </CollapsibleContent>
      </Collapsible>
    );
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="p-4 flex items-center gap-3 border-b border-slate-100">
        <div className="h-9 w-9 rounded-lg bg-indigo-600 flex items-center justify-center overflow-hidden shadow-md ring-2 ring-indigo-100">
          <span className="font-display font-bold text-white text-xl">B</span>
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight tracking-tight text-slate-900">Baniya</h1>
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">Accounting</p>
        </div>
      </div>

      <ScrollArea className="flex-1 py-3">
        <div className="px-2 space-y-0.5">
          <NavItem href="/" icon={Home} label="Home" />
          
          <CollapsibleNavItem id="items" icon={Package} label="Items">
            <Link href="/products/new">
              <Button
                variant="ghost"
                className={cn(
                  "w-full justify-start gap-2 font-medium transition-all duration-200 h-9 pl-10 mb-1",
                  "bg-indigo-600 text-white hover:bg-indigo-700 hover:text-white rounded-md"
                )}
              >
                Items
                <Plus className="h-3.5 w-3.5 ml-auto" />
              </Button>
            </Link>
            <NavItem href="/products" label="Items" indent />
          </CollapsibleNavItem>
          
          <CollapsibleNavItem id="sales" icon={ShoppingCart} label="Sales">
            <NavItem href="/invoices" label="Invoices" indent />
            <NavItem href="/invoices/import" label="Import Invoices" indent />
            <NavItem href="/estimates" label="Estimates" indent />
            <NavItem href="/customers" label="Customers" indent />
          </CollapsibleNavItem>
          
          <CollapsibleNavItem id="purchases" icon={ShoppingBag} label="Purchases">
            <NavItem href="/vendors" label="Vendors" indent />
            <NavItem href="/expenses" label="Expenses" indent />
            <NavItem href="/purchase-orders" label="Purchase Orders" indent />
            <NavItem href="/bills" label="Bills" indent />
            <NavItem href="/payments-made" label="Payments Made" indent />
            <NavItem href="/vendor-credits" label="Vendor Credits" indent />
          </CollapsibleNavItem>
          
          <NavItem href="/time-tracking" icon={Clock} label="Time Tracking" />
          
          <NavItem href="/banking" icon={Building2} label="Banking" />
          
          <NavItem href="/filing-compliance" icon={FileCheck} label="Filing & Compliance" />
          
          <NavItem href="/accountant" icon={UserCog} label="Accountant" />
          
          <NavItem href="/reports" icon={BarChart3} label="Reports" />
          
          <NavItem href="/documents" icon={FolderOpen} label="Documents" />
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white hover:shadow-sm transition-all cursor-pointer border border-transparent hover:border-slate-200">
          <Avatar className="h-8 w-8 border border-slate-200">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback className="bg-indigo-100 text-indigo-700">AD</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">Admin User</p>
            <p className="text-xs text-slate-500 truncate">admin@baniya.com</p>
          </div>
          <SettingsIcon className="h-4 w-4 text-slate-400" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/50 flex font-sans text-slate-900">
      {/* Desktop Sidebar */}
      <aside className="hidden md:block w-64 fixed inset-y-0 z-30 bg-white">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
        <SheetContent side="left" className="p-0 w-72">
          <SidebarContent />
        </SheetContent>
      </Sheet>

      <main className="flex-1 md:ml-64 min-h-screen flex flex-col transition-all duration-300 ease-in-out">
        {/* Mobile Menu Toggle */}
        <div className="md:hidden sticky top-0 z-20 bg-white border-b border-slate-200 px-4 py-3">
          <Button variant="ghost" size="icon" onClick={() => setIsMobileOpen(true)} className="-ml-2">
            <Menu className="h-5 w-5 text-slate-600" />
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-4 lg:p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
