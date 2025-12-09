import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { jsPDF } from "jspdf";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
    Plus, 
    Download, 
    Send, 
    MoreHorizontal, 
    Trash2, 
    Pencil,
    MessageSquare,
    CreditCard,
    HelpCircle,
    Mail,
    Printer,
    Copy,
    X,
    Menu
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { useToast } from "@/hooks/use-toast";
import { useAppStore, type Invoice } from "@/lib/store";

export default function Invoices() {
    const [, setLocation] = useLocation();
    const { invoices, deleteInvoice } = useAppStore();
    const { toast } = useToast();
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(
        invoices.length > 0 ? invoices[0] : null
    );
    const [activeTab, setActiveTab] = useState("whats-next");

    useEffect(() => {
        if (invoices.length === 0) {
            setSelectedInvoice(null);
        } else if (selectedInvoice) {
            const stillExists = invoices.find(inv => inv.id === selectedInvoice.id);
            if (!stillExists) {
                setSelectedInvoice(invoices[0]);
            } else {
                const updatedInvoice = invoices.find(inv => inv.id === selectedInvoice.id);
                if (updatedInvoice) {
                    setSelectedInvoice(updatedInvoice);
                }
            }
        } else if (!selectedInvoice && invoices.length > 0) {
            setSelectedInvoice(invoices[0]);
        }
    }, [invoices]);

    const getStatusColor = (status: Invoice["status"]) => {
        switch (status) {
            case "paid":
                return "bg-green-100 text-green-700 border-green-200";
            case "pending":
                return "bg-yellow-100 text-yellow-700 border-yellow-200";
            case "overdue":
                return "bg-red-100 text-red-700 border-red-200";
            case "draft":
                return "bg-gray-100 text-gray-600 border-gray-200";
            default:
                return "";
        }
    };

    const getStatusBadgeStyle = (status: Invoice["status"]) => {
        switch (status) {
            case "paid":
                return "bg-green-500 text-white";
            case "pending":
                return "bg-orange-500 text-white";
            case "overdue":
                return "bg-red-500 text-white";
            case "draft":
                return "bg-gray-400 text-white";
            default:
                return "bg-gray-400 text-white";
        }
    };

    const parseDateString = (dateStr: string): Date => {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
        }
        return new Date(dateStr);
    };

    const getCalculatedStatus = (invoice: Invoice): { label: string; color: string; bgColor: string } => {
        if (invoice.status === "draft") {
            return { label: "DRAFT", color: "text-gray-600", bgColor: "bg-gray-100" };
        }
        if (invoice.status === "paid" || invoice.terms === "paid") {
            return { label: "PAID", color: "text-green-700", bgColor: "bg-green-100" };
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dueDate = parseDateString(invoice.dueDate);
        dueDate.setHours(0, 0, 0, 0);
        
        const diffTime = dueDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (invoice.terms === "due_on_receipt") {
            if (diffDays < 0) {
                return { label: "OVERDUE", color: "text-red-700", bgColor: "bg-red-100" };
            }
            return { label: "DUE TODAY", color: "text-orange-700", bgColor: "bg-orange-100" };
        }

        if (diffDays < 0) {
            return { label: "OVERDUE", color: "text-red-700", bgColor: "bg-red-100" };
        } else if (diffDays === 0) {
            return { label: "DUE TODAY", color: "text-orange-700", bgColor: "bg-orange-100" };
        } else if (diffDays <= 7) {
            return { label: `DUE IN ${diffDays} DAYS`, color: "text-orange-600", bgColor: "bg-orange-50" };
        } else {
            return { label: "PENDING", color: "text-yellow-700", bgColor: "bg-yellow-100" };
        }
    };

    const getDueBadgeStyle = (dueDate: string, status: Invoice["status"]) => {
        if (status === "paid") return null;
        const today = new Date();
        const due = parseDateString(dueDate);
        const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        if (diffDays < 0) {
            return { text: `OVERDUE BY ${Math.abs(diffDays)} DAYS`, className: "text-red-600 font-semibold" };
        } else if (diffDays <= 7) {
            return { text: `DUE IN ${diffDays} DAYS`, className: "text-orange-600 font-semibold" };
        }
        return null;
    };

    const handleSelectInvoice = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
    };

    const handleEditInvoice = (invoiceId: string) => {
        setLocation(`/invoices/new?edit=${invoiceId}`);
    };

    const handleDownloadPDF = (invoice: Invoice) => {
        const doc = new jsPDF();
        
        doc.setFontSize(24);
        doc.setFont("helvetica", "bold");
        doc.text("INVOICE", 105, 30, { align: "center" });
        
        doc.setFontSize(12);
        doc.setFont("helvetica", "normal");
        
        doc.setDrawColor(0);
        doc.setLineWidth(0.5);
        doc.line(20, 40, 190, 40);
        
        const startY = 55;
        const lineHeight = 10;
        
        doc.setFont("helvetica", "bold");
        doc.text("Invoice Number:", 20, startY);
        doc.setFont("helvetica", "normal");
        doc.text(invoice.invoiceNumber, 70, startY);
        
        doc.setFont("helvetica", "bold");
        doc.text("Customer:", 20, startY + lineHeight);
        doc.setFont("helvetica", "normal");
        doc.text(invoice.customerName, 70, startY + lineHeight);
        
        doc.setFont("helvetica", "bold");
        doc.text("Invoice Date:", 20, startY + lineHeight * 2);
        doc.setFont("helvetica", "normal");
        doc.text(invoice.date, 70, startY + lineHeight * 2);
        
        doc.setFont("helvetica", "bold");
        doc.text("Due Date:", 20, startY + lineHeight * 3);
        doc.setFont("helvetica", "normal");
        doc.text(invoice.dueDate, 70, startY + lineHeight * 3);
        
        doc.setFont("helvetica", "bold");
        doc.text("Status:", 20, startY + lineHeight * 4);
        doc.setFont("helvetica", "normal");
        doc.text(invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1), 70, startY + lineHeight * 4);
        
        doc.line(20, startY + lineHeight * 5, 190, startY + lineHeight * 5);
        
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("Amount:", 20, startY + lineHeight * 6 + 5);
        doc.text(`Rs ${invoice.amount.toFixed(2)}`, 190, startY + lineHeight * 6 + 5, { align: "right" });
        
        doc.line(20, startY + lineHeight * 7 + 5, 190, startY + lineHeight * 7 + 5);
        
        doc.setFontSize(10);
        doc.setFont("helvetica", "italic");
        doc.text("Thank you for your business!", 105, startY + lineHeight * 9, { align: "center" });
        
        doc.setFontSize(8);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 105, 280, { align: "center" });
        
        doc.save(`${invoice.invoiceNumber}.pdf`);
        
        toast({
            title: "PDF Downloaded",
            description: `${invoice.invoiceNumber}.pdf has been downloaded successfully.`,
        });
    };

    const handleSendToCustomer = (invoice: Invoice) => {
        toast({
            title: "Invoice Sent",
            description: `${invoice.invoiceNumber} has been sent to ${invoice.customerName}.`,
        });
    };

    const handleDeleteClick = (invoiceId: string) => {
        setInvoiceToDelete(invoiceId);
        setDeleteDialogOpen(true);
    };

    const confirmDelete = () => {
        if (invoiceToDelete) {
            const currentIndex = invoices.findIndex(i => i.id === invoiceToDelete);
            const remainingInvoices = invoices.filter(i => i.id !== invoiceToDelete);
            
            deleteInvoice(invoiceToDelete);
            
            if (selectedInvoice?.id === invoiceToDelete) {
                if (remainingInvoices.length > 0) {
                    const nextIndex = Math.min(currentIndex, remainingInvoices.length - 1);
                    setSelectedInvoice(remainingInvoices[nextIndex]);
                } else {
                    setSelectedInvoice(null);
                }
            }
            
            toast({
                title: "Invoice Deleted",
                description: "The invoice has been permanently deleted.",
                variant: "destructive",
            });
        }
        setDeleteDialogOpen(false);
        setInvoiceToDelete(null);
    };

    const handleMarkAsSent = (invoice: Invoice) => {
        toast({
            title: "Marked as Sent",
            description: `${invoice.invoiceNumber} has been marked as sent.`,
        });
    };

    const handleRecordPayment = (invoice: Invoice) => {
        toast({
            title: "Payment Recorded",
            description: `Payment recorded for ${invoice.invoiceNumber}.`,
        });
    };

    return (
        <div className="h-[calc(100vh-80px)] flex flex-col">
            <div className="flex h-full border border-slate-200 rounded-lg overflow-hidden bg-white shadow-sm">
                {/* Left Sidebar - Invoice List */}
                <div className="w-[320px] min-w-[320px] border-r border-slate-200 flex flex-col bg-white">
                    {/* Header */}
                    <div className="p-3 border-b border-slate-200 flex items-center justify-between bg-white">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-medium text-slate-700">All Invoices</span>
                            <span className="text-xs text-slate-400">({invoices.length})</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <Link href="/invoices/new">
                                <Button size="sm" className="h-8 bg-red-500 hover:bg-red-600 text-white gap-1 text-xs">
                                    <Plus className="h-3.5 w-3.5" /> New
                                </Button>
                            </Link>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                <Menu className="h-4 w-4 text-slate-500" />
                            </Button>
                        </div>
                    </div>
                    
                    {/* Invoice List */}
                    <ScrollArea className="flex-1">
                        <div className="divide-y divide-slate-100">
                            {invoices.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    <p className="text-sm">No invoices yet</p>
                                    <p className="text-xs mt-1">Create your first invoice to get started</p>
                                </div>
                            ) : (
                                invoices.map((invoice) => {
                                    const dueBadge = getDueBadgeStyle(invoice.dueDate, invoice.status);
                                    return (
                                        <div
                                            key={invoice.id}
                                            onClick={() => handleSelectInvoice(invoice)}
                                            className={`p-3 cursor-pointer transition-colors ${
                                                selectedInvoice?.id === invoice.id 
                                                    ? "bg-blue-50 border-l-2 border-l-blue-500" 
                                                    : "hover:bg-slate-50 border-l-2 border-l-transparent"
                                            }`}
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium text-slate-900 text-sm truncate">
                                                        {invoice.customerName}
                                                    </p>
                                                    <div className="flex items-center gap-2 mt-0.5">
                                                        <span className="text-xs text-blue-600 font-medium">
                                                            {invoice.invoiceNumber}
                                                        </span>
                                                        <span className="text-xs text-slate-400">
                                                            {invoice.date}
                                                        </span>
                                                    </div>
                                                    <div className="mt-1.5">
                                                        {(() => {
                                                            const calculatedStatus = getCalculatedStatus(invoice);
                                                            return (
                                                                <Badge className={`text-[10px] px-1.5 py-0 border-0 uppercase ${calculatedStatus.bgColor} ${calculatedStatus.color}`}>
                                                                    {calculatedStatus.label}
                                                                </Badge>
                                                            );
                                                        })()}
                                                    </div>
                                                </div>
                                                <span className="text-sm font-semibold text-slate-900 whitespace-nowrap">
                                                    ₹{invoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                </span>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Right Panel - Invoice Preview */}
                <div className="flex-1 flex flex-col bg-slate-50 min-w-0">
                    {selectedInvoice ? (
                        <>
                            {/* Header Bar */}
                            <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between">
                                <h2 className="text-lg font-semibold text-slate-900">
                                    {selectedInvoice.invoiceNumber}
                                </h2>
                                <div className="flex items-center gap-1">
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-slate-500 hover:text-slate-700"
                                        onClick={() => handleEditInvoice(selectedInvoice.id)}
                                        title="Edit"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-slate-500 hover:text-slate-700"
                                        onClick={() => handleDownloadPDF(selectedInvoice)}
                                        title="Download PDF"
                                    >
                                        <Download className="h-4 w-4" />
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-slate-500 hover:text-slate-700"
                                        title="Print"
                                    >
                                        <Printer className="h-4 w-4" />
                                    </Button>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-slate-500 hover:text-slate-700"
                                        onClick={() => handleSendToCustomer(selectedInvoice)}
                                        title="Send Email"
                                    >
                                        <Mail className="h-4 w-4" />
                                    </Button>
                                    <div className="w-px h-5 bg-slate-200 mx-1" />
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="h-8 text-xs"
                                        onClick={() => handleRecordPayment(selectedInvoice)}
                                    >
                                        Record Payment
                                    </Button>
                                    <DropdownMenu modal={false}>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" size="sm" className="h-8 text-xs gap-1">
                                                More <MoreHorizontal className="h-3.5 w-3.5" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-48 bg-white border border-slate-200 shadow-lg z-[100]">
                                            <DropdownMenuItem onClick={() => handleEditInvoice(selectedInvoice.id)}>
                                                <Pencil className="mr-2 h-4 w-4" /> Edit Invoice
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Copy className="mr-2 h-4 w-4" /> Duplicate
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem 
                                                className="text-destructive focus:text-destructive"
                                                onClick={() => handleDeleteClick(selectedInvoice.id)}
                                            >
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                    <Button 
                                        variant="ghost" 
                                        size="icon" 
                                        className="h-8 w-8 text-slate-400 hover:text-slate-600"
                                        onClick={() => setSelectedInvoice(null)}
                                    >
                                        <X className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>

                            {/* Tabs */}
                            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                                <div className="px-4 bg-white border-b border-slate-200">
                                    <TabsList className="h-10 bg-transparent p-0 gap-6">
                                        <TabsTrigger 
                                            value="whats-next" 
                                            className="h-10 px-0 pb-0 pt-0 data-[state=active]:border-b-2 data-[state=active]:border-blue-500 data-[state=active]:shadow-none rounded-none bg-transparent text-xs font-medium uppercase tracking-wide"
                                        >
                                            <HelpCircle className="h-3.5 w-3.5 mr-1.5" />
                                            What's Next
                                        </TabsTrigger>
                                        <TabsTrigger 
                                            value="comments" 
                                            className="h-10 px-0 pb-0 pt-0 data-[state=active]:border-b-2 data-[state=active]:border-blue-500 data-[state=active]:shadow-none rounded-none bg-transparent text-xs font-medium uppercase tracking-wide"
                                        >
                                            <MessageSquare className="h-3.5 w-3.5 mr-1.5" />
                                            Comments & History
                                        </TabsTrigger>
                                        <TabsTrigger 
                                            value="payments" 
                                            className="h-10 px-0 pb-0 pt-0 data-[state=active]:border-b-2 data-[state=active]:border-blue-500 data-[state=active]:shadow-none rounded-none bg-transparent text-xs font-medium uppercase tracking-wide"
                                        >
                                            <CreditCard className="h-3.5 w-3.5 mr-1.5" />
                                            Payments
                                        </TabsTrigger>
                                    </TabsList>
                                </div>

                                <ScrollArea className="flex-1">
                                    <TabsContent value="whats-next" className="m-0 p-4">
                                        <div className="bg-white rounded-lg border border-slate-200 p-4 flex items-start gap-4">
                                            <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                                                <HelpCircle className="h-5 w-5 text-purple-600" />
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-slate-900">Send the Invoice</h3>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    Invoice has been created. You can now email this invoice to your customer or mark it as sent.
                                                </p>
                                            </div>
                                            <div className="flex gap-2 flex-shrink-0">
                                                <Button 
                                                    variant="outline" 
                                                    size="sm"
                                                    onClick={() => handleMarkAsSent(selectedInvoice)}
                                                >
                                                    Mark as Sent
                                                </Button>
                                                <Button 
                                                    size="sm"
                                                    className="bg-blue-500 hover:bg-blue-600"
                                                    onClick={() => handleSendToCustomer(selectedInvoice)}
                                                >
                                                    <Send className="h-3.5 w-3.5 mr-1.5" />
                                                    Send Invoice
                                                </Button>
                                            </div>
                                        </div>

                                        {/* Invoice Preview */}
                                        <div className="mt-4 bg-white rounded-lg border border-slate-200 overflow-hidden">
                                            <div className="relative">
                                                {/* Status Ribbon */}
                                                <div className={`absolute top-4 -left-8 px-10 py-1 transform -rotate-45 text-xs font-semibold uppercase ${getStatusBadgeStyle(selectedInvoice.status)}`}>
                                                    {selectedInvoice.status}
                                                </div>
                                                
                                                <div className="p-8 pt-12">
                                                    {/* Company Info */}
                                                    <div className="flex justify-between items-start mb-8">
                                                        <div>
                                                            <h3 className="font-bold text-slate-900 text-lg">Your Company</h3>
                                                            <p className="text-sm text-slate-500 mt-1">
                                                                123 Business Street<br />
                                                                City, State 12345<br />
                                                                India
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <h2 className="text-3xl font-bold text-red-500 mb-2">INVOICE</h2>
                                                            <p className="text-sm text-slate-600"># {selectedInvoice.invoiceNumber}</p>
                                                            <p className="text-sm mt-2">
                                                                <span className="text-slate-500">Balance Due</span>
                                                                <br />
                                                                <span className="text-xl font-bold text-slate-900">
                                                                    ₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {/* Bill To */}
                                                    <div className="mb-8">
                                                        <p className="text-xs text-blue-600 font-medium uppercase mb-1">Bill To</p>
                                                        <p className="font-semibold text-blue-600">{selectedInvoice.customerName}</p>
                                                        <p className="text-sm text-slate-500 mt-1">
                                                            Customer Address Line 1<br />
                                                            City, State ZIP<br />
                                                            India
                                                        </p>
                                                    </div>

                                                    {/* Invoice Details */}
                                                    <div className="grid grid-cols-3 gap-4 mb-8 text-sm">
                                                        <div>
                                                            <p className="text-blue-600 font-medium">Invoice Date</p>
                                                            <p className="text-slate-900">{selectedInvoice.date}</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-blue-600 font-medium">Terms</p>
                                                            <p className="text-slate-900">Due on Receipt</p>
                                                        </div>
                                                        <div>
                                                            <p className="text-blue-600 font-medium">Due Date</p>
                                                            <p className="text-slate-900">{selectedInvoice.dueDate}</p>
                                                        </div>
                                                    </div>

                                                    {/* Line Items Table */}
                                                    <div className="border border-slate-200 rounded-lg overflow-hidden mb-6">
                                                        <table className="w-full text-sm">
                                                            <thead className="bg-blue-600 text-white">
                                                                <tr>
                                                                    <th className="px-4 py-2 text-left font-medium">#</th>
                                                                    <th className="px-4 py-2 text-left font-medium">Item & Description</th>
                                                                    <th className="px-4 py-2 text-right font-medium">Qty</th>
                                                                    <th className="px-4 py-2 text-right font-medium">Rate</th>
                                                                    <th className="px-4 py-2 text-right font-medium">Amount</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                <tr className="border-t border-slate-200">
                                                                    <td className="px-4 py-3">1</td>
                                                                    <td className="px-4 py-3">
                                                                        <p className="font-medium text-slate-900">Product / Service</p>
                                                                        <p className="text-xs text-slate-500">Description of the item</p>
                                                                    </td>
                                                                    <td className="px-4 py-3 text-right">1.00</td>
                                                                    <td className="px-4 py-3 text-right">₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                                    <td className="px-4 py-3 text-right">₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                                                                </tr>
                                                            </tbody>
                                                        </table>
                                                    </div>

                                                    {/* Totals */}
                                                    <div className="flex justify-end">
                                                        <div className="w-64 text-sm">
                                                            <div className="flex justify-between py-2 border-b border-slate-200">
                                                                <span className="text-slate-500">Sub Total</span>
                                                                <span className="text-slate-900">₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                                            </div>
                                                            <div className="flex justify-between py-2 font-semibold">
                                                                <span>Total</span>
                                                                <span>₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                                            </div>
                                                            {selectedInvoice.status === "paid" && (
                                                                <div className="flex justify-between py-2 text-green-600">
                                                                    <span>Payment Made</span>
                                                                    <span>(-) ₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                                                </div>
                                                            )}
                                                            <div className="flex justify-between py-2 border-t border-slate-200 font-bold text-base">
                                                                <span>Balance Due</span>
                                                                <span>₹{selectedInvoice.status === "paid" ? "0.00" : selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="comments" className="m-0 p-4">
                                        <div className="bg-white rounded-lg border border-slate-200 p-6">
                                            <div className="text-center py-8">
                                                <MessageSquare className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                                                <h3 className="font-medium text-slate-900">No Comments Yet</h3>
                                                <p className="text-sm text-slate-500 mt-1">
                                                    Add comments to keep track of important notes for this invoice.
                                                </p>
                                            </div>
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="payments" className="m-0 p-4">
                                        <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
                                            {selectedInvoice.status === "paid" ? (
                                                <table className="w-full text-sm">
                                                    <thead className="bg-slate-50 border-b border-slate-200">
                                                        <tr>
                                                            <th className="px-4 py-3 text-left font-medium text-slate-600">DATE</th>
                                                            <th className="px-4 py-3 text-left font-medium text-slate-600">PAYMENT #</th>
                                                            <th className="px-4 py-3 text-left font-medium text-slate-600">REFERENCE#</th>
                                                            <th className="px-4 py-3 text-left font-medium text-slate-600">PAYMENT MODE</th>
                                                            <th className="px-4 py-3 text-right font-medium text-slate-600">AMOUNT</th>
                                                            <th className="px-4 py-3 text-right font-medium text-slate-600"></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        <tr className="border-b border-slate-100">
                                                            <td className="px-4 py-3 text-slate-900">{selectedInvoice.date}</td>
                                                            <td className="px-4 py-3 text-blue-600 font-medium">1</td>
                                                            <td className="px-4 py-3 text-slate-500">Payment Ref</td>
                                                            <td className="px-4 py-3 text-slate-500">Cash</td>
                                                            <td className="px-4 py-3 text-right text-slate-900 font-medium">
                                                                ₹{selectedInvoice.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                                            </td>
                                                            <td className="px-4 py-3 text-right">
                                                                <div className="flex justify-end gap-1">
                                                                    <Button variant="ghost" size="icon" className="h-7 w-7">
                                                                        <Pencil className="h-3.5 w-3.5" />
                                                                    </Button>
                                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </Button>
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <div className="text-center py-8">
                                                    <CreditCard className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                                                    <h3 className="font-medium text-slate-900">No Payments Yet</h3>
                                                    <p className="text-sm text-slate-500 mt-1">
                                                        Record a payment when you receive one from your customer.
                                                    </p>
                                                    <Button 
                                                        variant="outline" 
                                                        size="sm" 
                                                        className="mt-4"
                                                        onClick={() => handleRecordPayment(selectedInvoice)}
                                                    >
                                                        <CreditCard className="h-4 w-4 mr-2" />
                                                        Record Payment
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>
                                </ScrollArea>
                            </Tabs>
                        </>
                    ) : (
                        <div className="flex-1 flex items-center justify-center">
                            <div className="text-center">
                                <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                                    <HelpCircle className="h-8 w-8 text-slate-400" />
                                </div>
                                <h3 className="font-medium text-slate-900">Select an Invoice</h3>
                                <p className="text-sm text-slate-500 mt-1">
                                    Choose an invoice from the list to view details
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Invoice</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete this invoice? This action cannot be undone.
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
