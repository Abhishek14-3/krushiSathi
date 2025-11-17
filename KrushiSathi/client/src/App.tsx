import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { ProtectedRoute } from "@/components/protected-route";
import { BottomNav } from "@/components/bottom-nav";

import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";

import FarmerDashboard from "@/pages/farmer/dashboard";
import FarmerMarketplace from "@/pages/farmer/marketplace";
import FarmerRentals from "@/pages/farmer/rentals";
import FarmerLabor from "@/pages/farmer/labor";
import FarmerProfile from "@/pages/farmer/profile";

import SellerDashboard from "@/pages/seller/dashboard";
import SellerEquipment from "@/pages/seller/equipment";
import SellerBookings from "@/pages/seller/bookings";
import SellerProfile from "@/pages/seller/profile";

import LaborerJobs from "@/pages/laborer/jobs";
import LaborerProfile from "@/pages/laborer/profile";

import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />

      <Route path="/farmer/dashboard">
        <ProtectedRoute allowedRoles={["FARMER"]}>
          <FarmerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/farmer/marketplace">
        <ProtectedRoute allowedRoles={["FARMER"]}>
          <FarmerMarketplace />
        </ProtectedRoute>
      </Route>
      <Route path="/farmer/rentals">
        <ProtectedRoute allowedRoles={["FARMER"]}>
          <FarmerRentals />
        </ProtectedRoute>
      </Route>
      <Route path="/farmer/labor">
        <ProtectedRoute allowedRoles={["FARMER"]}>
          <FarmerLabor />
        </ProtectedRoute>
      </Route>
      <Route path="/farmer/profile">
        <ProtectedRoute allowedRoles={["FARMER"]}>
          <FarmerProfile />
        </ProtectedRoute>
      </Route>

      <Route path="/seller/dashboard">
        <ProtectedRoute allowedRoles={["SELLER"]}>
          <SellerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/seller/equipment">
        <ProtectedRoute allowedRoles={["SELLER"]}>
          <SellerEquipment />
        </ProtectedRoute>
      </Route>
      <Route path="/seller/bookings">
        <ProtectedRoute allowedRoles={["SELLER"]}>
          <SellerBookings />
        </ProtectedRoute>
      </Route>
      <Route path="/seller/profile">
        <ProtectedRoute allowedRoles={["SELLER"]}>
          <SellerProfile />
        </ProtectedRoute>
      </Route>

      <Route path="/laborer/jobs">
        <ProtectedRoute allowedRoles={["LABORER"]}>
          <LaborerJobs />
        </ProtectedRoute>
      </Route>
      <Route path="/laborer/profile">
        <ProtectedRoute allowedRoles={["LABORER"]}>
          <LaborerProfile />
        </ProtectedRoute>
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Router />
          <BottomNav />
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
