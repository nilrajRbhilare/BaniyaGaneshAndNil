import { useState } from "react";
import { Link, useLocation } from "wouter";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  ChevronDown,
  ArrowUpDown,
  Eye,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAppStore } from "@/lib/store";

type FilterType = "all" | "active" | "inactive" | "with_gstin" | "without_gstin" | "business" | "individual";

export default function Customers() {
  const [, setLocation] = useLocation();
  const { customers, deleteCustomer } = useAppStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [gstFilter, setGstFilter] = useState<string>("all");
  const [customerTypeFilter, setCustomerTypeFilter] = useState<string>("all");
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);

  const filteredCustomers = customers.filter((customer) => {
    const matchesSearch = 
      customer.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      customer.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (customer.gstin?.toLowerCase().includes(searchQuery.toLowerCase()) || false);

    let matchesFilter = true;
    switch (activeFilter) {
      case "active":
        matchesFilter = customer.status === "active";
        break;
      case "inactive":
        matchesFilter = customer.status === "inactive";
        break;
      case "with_gstin":
        matchesFilter = !!customer.gstin;
        break;
      case "without_gstin":
        matchesFilter = !customer.gstin;
        break;
      case "business":
        matchesFilter = customer.customerType === "business";
        break;
      case "individual":
        matchesFilter = customer.customerType === "individual";
        break;
      default:
        matchesFilter = true;
    }

    let matchesGst = true;
    if (gstFilter !== "all") {
      matchesGst = customer.gstTreatment === gstFilter;
    }

    let matchesType = true;
    if (customerTypeFilter !== "all") {
      matchesType = customer.customerType === customerTypeFilter;
    }

    return matchesSearch && matchesFilter && matchesGst && matchesType;
  });

  const toggleSelectAll = () => {
    if (selectedRows.length === filteredCustomers.length) {
      setSelectedRows([]);
    } else {
      setSelectedRows(filteredCustomers.map(c => c.id));
    }
  };

  const toggleSelectRow = (id: string) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  const handleDeleteClick = (id: string) => {
    setCustomerToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete);
      setSelectedRows(selectedRows.filter(rowId => rowId !== customerToDelete));
      toast({
        title: "Customer Deleted",
        description: "The customer has been permanently deleted.",
        variant: "destructive",
      });
    }
    setDeleteDialogOpen(false);
    setCustomerToDelete(null);
  };

  const clearFilters = () => {
    setActiveFilter("all");
    setGstFilter("all");
    setCustomerTypeFilter("all");
    setSearchQuery("");
  };

  const hasActiveFilters = activeFilter !== "all" || gstFilter !== "all" || customerTypeFilter !== "all" || searchQuery !== "";

  const getFilterLabel = (filter: FilterType) => {
    switch (filter) {
      case "active": return "Active Customers";
      case "inactive": return "Inactive Customers";
      case "with_gstin": return "With GSTIN";
      case "without_gstin": return "Without GSTIN";
      case "business": return "Business";
      case "individual": return "Individual";
      default: return "All Customers";
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto h-full flex flex-col space-y-4 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-2 cursor-pointer group">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">All Customers</h1>
          <ChevronDown className="h-5 w-5 text-slate-400 group-hover:text-slate-600 transition-colors" />
        </div>
        
        <div className="flex items-center gap-3">
          <Link href="/customers/new">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white shadow-sm">
              <Plus className="h-4 w-4 mr-2" /> New
            </Button>
          </Link>
          
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="border-slate-200">
                <MoreHorizontal className="h-4 w-4 text-slate-500" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Display Settings</SheetTitle>
                <SheetDescription>
                  Customize columns and view preferences.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between bg-slate-50/50 p-3 rounded-lg">
        <div className="flex flex-wrap items-center gap-2 w-full">
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="bg-white border-slate-200 text-slate-600 h-9">
                <Filter className="h-3.5 w-3.5 mr-2 text-slate-500" />
                {activeFilter === "all" ? "Filter" : getFilterLabel(activeFilter)}
                <ChevronDown className="h-3.5 w-3.5 ml-2 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56 z-[100]" sideOffset={5}>
              <DropdownMenuItem onClick={() => setActiveFilter("all")} className={activeFilter === "all" ? "bg-slate-100" : ""}>
                All Customers
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveFilter("active")} className={activeFilter === "active" ? "bg-slate-100" : ""}>
                Active Customers
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveFilter("inactive")} className={activeFilter === "inactive" ? "bg-slate-100" : ""}>
                Inactive Customers
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setActiveFilter("with_gstin")} className={activeFilter === "with_gstin" ? "bg-slate-100" : ""}>
                With GSTIN
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setActiveFilter("without_gstin")} className={activeFilter === "without_gstin" ? "bg-slate-100" : ""}>
                Without GSTIN
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Select value={gstFilter} onValueChange={setGstFilter}>
            <SelectTrigger className="w-[180px] h-9 bg-white border-slate-200">
              <SelectValue placeholder="GST Treatment" />
            </SelectTrigger>
            <SelectContent className="z-[100]">
              <SelectItem value="all">All GST Types</SelectItem>
              <SelectItem value="Registered - Regular">Registered - Regular</SelectItem>
              <SelectItem value="Registered - Composition">Registered - Composition</SelectItem>
              <SelectItem value="Unregistered">Unregistered</SelectItem>
              <SelectItem value="Overseas">Overseas</SelectItem>
            </SelectContent>
          </Select>

          <Select value={customerTypeFilter} onValueChange={setCustomerTypeFilter}>
            <SelectTrigger className="w-[140px] h-9 bg-white border-slate-200">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent className="z-[100]">
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="business">Business</SelectItem>
              <SelectItem value="individual">Individual</SelectItem>
            </SelectContent>
          </Select>
             
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input 
              placeholder="Search by name, email, company, or GSTIN..." 
              className="pl-9 bg-white border-slate-200 focus:border-blue-500 h-9 text-sm" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                onClick={() => setSearchQuery("")}
              >
                <X className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearFilters}
              className="text-slate-500 hover:text-slate-700"
            >
              Clear filters
            </Button>
          )}
        </div>
      </div>

      {hasActiveFilters && (
        <div className="text-sm text-slate-500">
          Showing {filteredCustomers.length} of {customers.length} customers
        </div>
      )}

      <Card className="border border-slate-200 shadow-sm overflow-visible rounded-md flex-1">
        <div className="overflow-x-auto overflow-y-visible">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow className="hover:bg-slate-50 border-b border-slate-200">
                <TableHead className="w-[40px] pl-4">
                  <Checkbox 
                    checked={filteredCustomers.length > 0 && selectedRows.length === filteredCustomers.length}
                    onCheckedChange={toggleSelectAll}
                  />
                </TableHead>
                <TableHead className="min-w-[200px] font-semibold text-slate-700 cursor-pointer group select-none">
                  <div className="flex items-center gap-1">
                    NAME
                    <ArrowUpDown className="h-3 w-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </TableHead>
                <TableHead className="min-w-[200px] font-semibold text-slate-700">COMPANY NAME</TableHead>
                <TableHead className="min-w-[200px] font-semibold text-slate-700">EMAIL</TableHead>
                <TableHead className="min-w-[150px] font-semibold text-slate-700">WORK PHONE</TableHead>
                <TableHead className="min-w-[150px] font-semibold text-slate-700">GST TREATMENT</TableHead>
                <TableHead className="min-w-[150px] text-right font-semibold text-slate-700">RECEIVABLES</TableHead>
                <TableHead className="w-[60px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredCustomers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                       <div className="bg-slate-100 p-3 rounded-full">
                          <Search className="h-6 w-6 text-slate-400" />
                       </div>
                       <p className="font-medium text-slate-900">No customers found</p>
                       <p className="text-sm">Try adjusting your search or filters.</p>
                       {hasActiveFilters && (
                         <Button variant="link" onClick={clearFilters} className="text-blue-600">
                           Clear all filters
                         </Button>
                       )}
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredCustomers.map((customer) => (
                  <TableRow 
                    key={customer.id} 
                    className={`group transition-colors cursor-pointer ${selectedRows.includes(customer.id) ? "bg-blue-50/50 hover:bg-blue-50/80" : "hover:bg-slate-50/80"}`}
                    onClick={(e) => {
                       if ((e.target as HTMLElement).closest('[data-no-navigate]')) return;
                       console.log("Navigate to customer", customer.id);
                    }}
                  >
                    <TableCell className="pl-4" data-no-navigate>
                      <Checkbox 
                        checked={selectedRows.includes(customer.id)}
                        onCheckedChange={() => toggleSelectRow(customer.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                    </TableCell>
                    <TableCell>
                      <span className="font-medium text-blue-600 hover:underline hover:text-blue-700">{customer.displayName}</span>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      {customer.companyName}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-slate-600">
                        {customer.email}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-slate-600">
                        {customer.workPhone}
                      </div>
                    </TableCell>
                    <TableCell>
                       <Badge variant="outline" className="font-normal text-slate-600 bg-slate-50 border-slate-200">
                          {customer.gstTreatment}
                       </Badge>
                    </TableCell>
                    <TableCell className="text-right font-medium text-slate-900">{customer.receivables}</TableCell>
                    <TableCell data-no-navigate className="relative">
                      <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent 
                          align="end" 
                          className="w-48 z-[100]"
                          sideOffset={5}
                        >
                          <DropdownMenuItem onClick={() => setLocation("/customers/new")}>
                            <Pencil className="mr-2 h-3.5 w-3.5 text-slate-500" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                             <Eye className="mr-2 h-3.5 w-3.5 text-slate-500" /> View Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-destructive focus:text-destructive focus:bg-destructive/10" 
                            onClick={() => handleDeleteClick(customer.id)}
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Customer</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this customer? This action cannot be undone and will remove all associated data.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
