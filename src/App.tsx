import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { PageTransition } from "@/components/animations";
import { initializeMockData } from "@/lib/mockData";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Layout from "./components/Layout";
import Sales from "./pages/sales/Sales";
import Customers from "./pages/sales/Customers";
import Invoices from "./pages/sales/Invoices";
import Quotes from "./pages/sales/Quotes";
import CreditNotes from "./pages/sales/CreditNotes";
import Purchases from "./pages/Purchases";
import Vendors from "./pages/purchases/Vendors";
import PurchaseInvoices from "./pages/purchases/PurchaseInvoices";
import PurchaseReturns from "./pages/purchases/PurchaseReturns";
import PurchaseOrders from "./pages/purchases/PurchaseOrders";
import Expenses from "./pages/purchases/Expenses";
import GRN from "./pages/purchases/GRN";
import Inventory from "./pages/inventory/Inventory";
import Items from "./pages/inventory/Items";
import Warehouses from "./pages/inventory/Warehouses";
import StockMovements from "./pages/inventory/StockMovements";
import Intelligence from "./pages/inventory/Intelligence";
import Adjustments from "./pages/inventory/Adjustments";
import Transfers from "./pages/inventory/Transfers";
import Reports from "./pages/Reports";
import ProfitLoss from "./pages/reports/ProfitLoss";
import BalanceSheet from "./pages/reports/BalanceSheet";
import TaxSummary from "./pages/reports/TaxSummary";
import InventorySummary from "./pages/reports/InventorySummary";
import TopCustomers from "./pages/reports/TopCustomers";
import VATReports from "./pages/reports/VATReports";
import AuditLog from "./pages/reports/AuditLog";
import Income from "./pages/reports/Income";
import ExpensesReport from "./pages/reports/Expenses";
import UserManagement from "./pages/system/UserManagement";
import Users from "./pages/Users";
import NotFound from "./pages/NotFound";
// Saqr Inventory 2.0 New Pages
import SalesOrders from "./pages/sales/SalesOrders";
import SalesReturns from "./pages/sales/SalesReturns";
import PurchaseCreditNotes from "./pages/purchases/PurchaseCreditNotes";

const queryClient = new QueryClient();

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, search]);

  return null;
};

const App = () => {
  useEffect(() => {
    initializeMockData();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/login" element={
              <PageTransition>
                <Login />
              </PageTransition>
            } />
            <Route element={<Layout />}>
              <Route path="/dashboard" element={
                <ProtectedRoute requiredPermission="dashboard">
                  <PageTransition>
                    <Dashboard />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <Sales />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/customers" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <Customers />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/invoices" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <Invoices />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/quotes" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <Quotes />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/credit-notes" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <CreditNotes />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/orders" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <SalesOrders />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/sales/returns" element={
                <ProtectedRoute requiredPermission="sales">
                  <PageTransition>
                    <SalesReturns />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <Purchases />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/vendors" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <Vendors />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/invoices" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <PurchaseInvoices />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/returns" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <PurchaseReturns />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/credit-notes" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <PurchaseCreditNotes />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/orders" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <PurchaseOrders />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/grn" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <GRN />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/purchases/expenses" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <Expenses />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/income" element={
                <ProtectedRoute requiredPermission="purchases">
                  <PageTransition>
                    <Income />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Inventory />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/items" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Items />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/warehouses" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Warehouses />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/movements" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <StockMovements />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/intelligence" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Intelligence />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/adjustments" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Adjustments />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/inventory/transfers" element={
                <ProtectedRoute requiredPermission="inventory">
                  <PageTransition>
                    <Transfers />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <Reports />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/profit-loss" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <ProfitLoss />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/balance-sheet" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <BalanceSheet />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/tax-summary" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <TaxSummary />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/inventory-summary" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <InventorySummary />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/top-customers" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <TopCustomers />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/vat" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <VATReports />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/audit-log" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <AuditLog />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/income" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <Income />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/reports/expenses" element={
                <ProtectedRoute requiredPermission="reports">
                  <PageTransition>
                    <ExpensesReport />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="/system/users" element={
                <ProtectedRoute requiredPermission="users">
                  <PageTransition>
                    <UserManagement />
                  </PageTransition>
                </ProtectedRoute>
              } />
              <Route path="*" element={
                <PageTransition>
                  <NotFound />
                </PageTransition>
              } />
            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
