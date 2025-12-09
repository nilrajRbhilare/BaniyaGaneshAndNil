# Baniya Accounting Application

## Overview
A full-stack accounting application for managing invoices, customers, products, vendors, expenses, and more. Built with React, Express, PostgreSQL, and Drizzle ORM.

## Project Architecture

### Frontend
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 7
- **UI Components**: Radix UI components with Tailwind CSS
- **Routing**: Wouter
- **State Management**: TanStack Query + React Context (AppProvider for invoices/customers)
- **Forms**: React Hook Form with Zod validation

### Backend
- **Server**: Express 4
- **Database**: PostgreSQL (Neon)
- **ORM**: Drizzle ORM
- **Authentication**: Passport.js (configured but not implemented yet)
- **Session Storage**: connect-pg-simple or memorystore

### Key Features
- Dashboard with business metrics
- Invoice management (create, import, view)
- Customer management
- Product & Services catalog
- Estimates
- Vendor management
- Expense tracking
- Purchase orders, bills, and payments
- Time tracking
- Banking integration
- Filing & Compliance
- Accountant collaboration
- Document management
- Reports
- Settings

## Development

### Setup
1. Dependencies are installed with `npm install`
2. Database schema is pushed with `npm run db:push`
3. Development server runs with `npm run dev`

### Architecture Details
- **Port**: Single server on port 5000 serving both API and frontend
- **Dev Mode**: Express server with Vite middleware for HMR
- **Production**: Express serves pre-built static files from dist/public
- **API Routes**: All backend routes are prefixed with `/api`

### Database
- PostgreSQL database with Drizzle ORM
- Currently has a `users` table for authentication
- Schema defined in `shared/schema.ts`
- Migrations run automatically with `drizzle-kit push`

## Deployment
- **Target**: Autoscale (stateless web application)
- **Build**: `npm run build` (builds both client and server)
- **Run**: `npm start` (runs bundled production server)

## Recent Changes (December 8, 2025)
- Imported from GitHub and configured for Replit environment
- Changed server binding from localhost to 0.0.0.0 for Replit compatibility
- Configured development workflow and deployment settings
- Pushed database schema to PostgreSQL
- Removed header component from all pages (search bar, notifications, profile dropdown)
- Added React Context state management (store.tsx) for real-time invoice/customer updates
- Invoice creation now uses customers from shared store
- Customer creation saves to shared store for real-time list updates
- Fixed dashboard buttons (New Invoice navigates, Export uses window.print)
- All create forms now navigate back to list views after saving

### UI Updates (December 8, 2025)
- **Invoice List Redesign**: Split-view layout with left sidebar list and right preview panel
  - Invoice list shows customer name, invoice number, date, status badge, amount
  - Active invoice highlighting with blue border
  - Preview panel with tabs: What's Next, Comments & History, Payments
  - Full invoice preview with status ribbon
  - Action buttons: edit, download PDF, print, email, record payment, more
  - Selection state syncs with store changes via useEffect
- **Dashboard Responsiveness**: 
  - Stats cards use responsive grid (2-col mobile, 4-col desktop)
  - Proper padding/text scaling at breakpoints
  - Cards use overflow-hidden and min-w-0 to prevent content overflow
- **Dropdown Styling**: 
  - Solid white background (not transparent)
  - border-slate-200 for visible borders
  - shadow-lg for better visibility
  - z-[100] for proper layering above other content

### Dashboard Redesign (December 9, 2025)
- **User Greeting Header**: Shows "Hello, [User]" with organization name and avatar
- **Tab Navigation**: Dashboard, Getting Started, Recent Updates tabs
- **Total Receivables Card**: Shows Total Unpaid Invoices, Current and Overdue amounts with "+ New" button
- **Total Payables Card**: Shows Total Unpaid Bills, Current and Overdue amounts with "+ New" button
- **Cash Flow Section**: Area chart with fiscal year dropdown, shows Incoming/Outgoing totals and cash balance dates
- **Income and Expense Section**: Bar chart with Accrual/Cash toggle, Total Income/Expenses legend
- **Top Expenses Section**: With fiscal year dropdown, empty state message
- **Projects Section**: Watchlist with add project link
- **Bank and Credit Cards Section**: With add bank account link
- **Account Watchlist Section**: With Accrual/Cash dropdown
- **Footer Section**: Mobile app promo, Other Apps links, Help & Support, Quick Links, copyright

### Items Page Implementation (December 9, 2025)
- **Items List Page**: Table view with columns: NAME, PURCHASE DESCRIPTION, PURCHASE RATE, DESCRIPTION, RATE, HSN/SAC, USAGE UNIT
  - Checkbox selection for items
  - "All Items" dropdown header
  - "+ New" button to create items
  - Action menu with Sort by, Import Items, Export, Preferences, Refresh List, Reset Column Width, Update New GST Rates, Validate HSN/SAC, HSN/SAC Update History
- **New Item Form** (slide-in panel):
  - Type toggle: Goods/Service - changes HSN Code to SAC when Service is selected
  - Name field (required)
  - Unit dropdown with searchable list and Configure Units option
  - HSN Code/SAC with search icon
  - Tax Preference dropdown (Taxable, Non-Taxable, Out of Scope, Non-GST Supply)
  - Exemption Reason field (appears when Tax Preference is Non-GST Supply)
  - Sales Information section with Sellable checkbox, Selling Price, Account, Description
  - Purchase Information section with Purchasable checkbox, Cost Price, Account, Description, Preferred Vendor
  - Default Tax Rates section (appears when Taxable) showing Intra State and Inter State tax rates
  - Enable Inventory prompt at the bottom
- **Sidebar Update**: Items submenu now includes "Items +" quick-action button linking to /products/new

### Sidebar & Navigation Updates (December 8, 2025)
- **Logo Change**: Renamed from "Books" to "Baniya"
- **Collapsible Sidebar Navigation**: Implemented expandable/collapsible menu structure
  - Home (dashboard)
  - Items (collapsible) - Items +, Items list
  - Sales (collapsible) - Invoices, Import Invoices, Estimates, Customers
  - Purchases (collapsible, expanded by default) - Vendors, Expenses, Purchase Orders, Bills, Payments Made, Vendor Credits
  - Time Tracking
  - Banking
  - Filing & Compliance
  - Accountant
  - Reports
  - Documents
- **New Stub Pages Created**:
  - Vendors (`/vendors`)
  - Expenses (`/expenses`)
  - Purchase Orders (`/purchase-orders`)
  - Bills (`/bills`)
  - Payments Made (`/payments-made`)
  - Vendor Credits (`/vendor-credits`)
  - Time Tracking (`/time-tracking`)
  - Banking (`/banking`)
  - Filing & Compliance (`/filing-compliance`)
  - Accountant (`/accountant`)
  - Documents (`/documents`)

## Project Structure
```
client/
  src/
    components/   - UI components (layout, ui library)
    pages/        - Application pages/routes
    lib/          - Utilities, query client, and store.tsx (React Context for state)
    hooks/        - Custom React hooks
server/
  index.ts        - Express server setup
  routes.ts       - API route registration
  storage.ts      - Data storage interface (currently in-memory)
  vite.ts         - Vite dev server integration
  static.ts       - Static file serving for production
shared/
  schema.ts       - Database schema (Drizzle)
script/
  build.ts        - Production build script
```

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection string (automatically provisioned)
- `SESSION_SECRET` - Session encryption secret
- `PORT` - Server port (defaults to 5000)
- `NODE_ENV` - Environment mode (development/production)
