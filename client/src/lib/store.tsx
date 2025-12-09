import { createContext, useContext, useState, ReactNode } from "react";

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerName: string;
  date: string;
  dueDate: string;
  amount: number;
  status: "paid" | "pending" | "overdue" | "draft";
  salespersonId?: string;
  terms?: string;
  billingAddress?: string;
}

export interface ContactPerson {
  id: string;
  customerId: string;
  salutation?: string;
  firstName: string;
  lastName: string;
  email?: string;
  workPhone?: string;
  mobile?: string;
}

export interface Customer {
  id: string;
  displayName: string;
  companyName: string;
  email: string;
  workPhone: string;
  gstTreatment: string;
  receivables: string;
  avatar: string;
  gstin?: string;
  customerType?: "business" | "individual";
  status?: "active" | "inactive";
  billingAddress?: string;
}

interface AppState {
  invoices: Invoice[];
  customers: Customer[];
  contactPersons: ContactPerson[];
  pendingCustomerId: string | null;
  setPendingCustomerId: (id: string | null) => void;
  addInvoice: (invoice: Omit<Invoice, "id">) => void;
  addCustomer: (customer: Omit<Customer, "id">) => Customer;
  deleteInvoice: (id: string) => void;
  deleteCustomer: (id: string) => void;
  updateInvoice: (id: string, updates: Partial<Invoice>) => void;
  addContactPerson: (person: Omit<ContactPerson, "id">) => ContactPerson;
  getContactPersonsByCustomer: (customerId: string) => ContactPerson[];
  getAllSalespersons: () => ContactPerson[];
}

const initialInvoices: Invoice[] = [
  {
    id: "1",
    invoiceNumber: "INV-00012",
    customerName: "Acme Corp Inc.",
    date: "04/12/2025",
    dueDate: "03/01/2026",
    amount: 1699.20,
    status: "pending",
  },
  {
    id: "2",
    invoiceNumber: "INV-00011",
    customerName: "Globex Corporation",
    date: "01/12/2025",
    dueDate: "31/12/2025",
    amount: 2450.00,
    status: "paid",
  },
  {
    id: "3",
    invoiceNumber: "INV-00010",
    customerName: "Soylent Corp",
    date: "28/11/2025",
    dueDate: "28/12/2025",
    amount: 3200.50,
    status: "overdue",
  },
  {
    id: "4",
    invoiceNumber: "INV-00009",
    customerName: "Initech LLC",
    date: "25/11/2025",
    dueDate: "25/12/2025",
    amount: 1850.00,
    status: "draft",
  },
];

const initialCustomers: Customer[] = [
  {
    id: "1",
    displayName: "Acme Corp",
    companyName: "Acme Corporation Ltd.",
    email: "billing@acme.com",
    workPhone: "+1 (555) 123-4567",
    gstTreatment: "Registered - Regular",
    receivables: "₹1,250.00",
    avatar: "AC",
    gstin: "29ABCDE1234F1Z5",
    customerType: "business",
    status: "active",
  },
  {
    id: "2",
    displayName: "Globex Inc",
    companyName: "Globex International Inc.",
    email: "accounts@globex.com",
    workPhone: "+1 (555) 987-6543",
    gstTreatment: "Registered - Composition",
    receivables: "₹0.00",
    avatar: "GL",
    gstin: "27FGHIJ5678K2Y3",
    customerType: "business",
    status: "active",
  },
  {
    id: "3",
    displayName: "Soylent Corp",
    companyName: "Soylent Industries",
    email: "finance@soylent.com",
    workPhone: "+1 (555) 456-7890",
    gstTreatment: "Registered - Regular",
    receivables: "₹450.00",
    avatar: "SC",
    customerType: "business",
    status: "active",
  },
  {
    id: "4",
    displayName: "Initech LLC",
    companyName: "Initech Solutions",
    email: "peter@initech.com",
    workPhone: "+1 (555) 111-2222",
    gstTreatment: "Unregistered",
    receivables: "₹0.00",
    avatar: "IN",
    customerType: "business",
    status: "inactive",
  },
  {
    id: "5",
    displayName: "Massive Dynamic",
    companyName: "Massive Dynamic Global",
    email: "contact@massivedynamic.com",
    workPhone: "+1 (555) 333-4444",
    gstTreatment: "Overseas",
    receivables: "₹3,400.00",
    avatar: "MD",
    customerType: "business",
    status: "active",
  },
];

const initialContactPersons: ContactPerson[] = [
  {
    id: "cp1",
    customerId: "1",
    salutation: "Mr.",
    firstName: "John",
    lastName: "Smith",
    email: "john.smith@acme.com",
    workPhone: "+1 (555) 123-4568",
  },
  {
    id: "cp2",
    customerId: "1",
    salutation: "Ms.",
    firstName: "Sarah",
    lastName: "Johnson",
    email: "sarah.j@acme.com",
    workPhone: "+1 (555) 123-4569",
  },
  {
    id: "cp3",
    customerId: "2",
    salutation: "Mr.",
    firstName: "Michael",
    lastName: "Brown",
    email: "m.brown@globex.com",
    workPhone: "+1 (555) 987-6544",
  },
  {
    id: "cp4",
    customerId: "3",
    salutation: "Mrs.",
    firstName: "Emily",
    lastName: "Davis",
    email: "emily.d@soylent.com",
    workPhone: "+1 (555) 456-7891",
  },
  {
    id: "cp5",
    customerId: "4",
    salutation: "Mr.",
    firstName: "Peter",
    lastName: "Gibbons",
    email: "peter@initech.com",
    workPhone: "+1 (555) 111-2223",
  },
];

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [contactPersons, setContactPersons] = useState<ContactPerson[]>(initialContactPersons);
  const [pendingCustomerId, setPendingCustomerId] = useState<string | null>(null);

  const addInvoice = (invoice: Omit<Invoice, "id">) => {
    const newInvoice: Invoice = {
      ...invoice,
      id: String(Date.now()),
    };
    setInvoices((prev) => [newInvoice, ...prev]);
  };

  const addCustomer = (customer: Omit<Customer, "id">): Customer => {
    const newCustomer: Customer = {
      ...customer,
      id: String(Date.now()),
    };
    setCustomers((prev) => [newCustomer, ...prev]);
    return newCustomer;
  };

  const deleteInvoice = (id: string) => {
    setInvoices((prev) => prev.filter((inv) => inv.id !== id));
  };

  const deleteCustomer = (id: string) => {
    setCustomers((prev) => prev.filter((cust) => cust.id !== id));
  };

  const updateInvoice = (id: string, updates: Partial<Invoice>) => {
    setInvoices((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv))
    );
  };

  const addContactPerson = (person: Omit<ContactPerson, "id">): ContactPerson => {
    const newPerson: ContactPerson = {
      ...person,
      id: `cp_${Date.now()}`,
    };
    setContactPersons((prev) => [...prev, newPerson]);
    return newPerson;
  };

  const getContactPersonsByCustomer = (customerId: string): ContactPerson[] => {
    return contactPersons.filter((cp) => cp.customerId === customerId);
  };

  const getAllSalespersons = (): ContactPerson[] => {
    return contactPersons;
  };

  return (
    <AppContext.Provider
      value={{
        invoices,
        customers,
        contactPersons,
        pendingCustomerId,
        setPendingCustomerId,
        addInvoice,
        addCustomer,
        deleteInvoice,
        deleteCustomer,
        updateInvoice,
        addContactPerson,
        getContactPersonsByCustomer,
        getAllSalespersons,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppStore must be used within an AppProvider");
  }
  return context;
}
