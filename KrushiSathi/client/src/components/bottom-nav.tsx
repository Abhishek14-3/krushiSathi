import { Home, ShoppingBag, Tractor, Users, User, Package, Calendar, Briefcase } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

export function BottomNav() {
  const [location, setLocation] = useLocation();
  const { user } = useAuth();

  if (!user) return null;

  const farmerTabs = [
    { label: "Home", icon: Home, path: "/farmer/dashboard", testId: "nav-home" },
    { label: "Marketplace", icon: ShoppingBag, path: "/farmer/marketplace", testId: "nav-marketplace" },
    { label: "Rentals", icon: Tractor, path: "/farmer/rentals", testId: "nav-rentals" },
    { label: "Labor", icon: Users, path: "/farmer/labor", testId: "nav-labor" },
    { label: "Profile", icon: User, path: "/farmer/profile", testId: "nav-profile" },
  ];

  const sellerTabs = [
    { label: "Dashboard", icon: Home, path: "/seller/dashboard", testId: "nav-dashboard" },
    { label: "Equipment", icon: Package, path: "/seller/equipment", testId: "nav-equipment" },
    { label: "Bookings", icon: Calendar, path: "/seller/bookings", testId: "nav-bookings" },
    { label: "Profile", icon: User, path: "/seller/profile", testId: "nav-profile" },
  ];

  const laborerTabs = [
    { label: "Jobs", icon: Briefcase, path: "/laborer/jobs", testId: "nav-jobs" },
    { label: "Profile", icon: User, path: "/laborer/profile", testId: "nav-profile" },
  ];

  const tabs =
    user.role === "FARMER"
      ? farmerTabs
      : user.role === "SELLER"
      ? sellerTabs
      : laborerTabs;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-card-border z-50 safe-area-inset-bottom">
      <div className="flex justify-around items-center h-16 px-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = location === tab.path;
          return (
            <button
              key={tab.path}
              data-testid={tab.testId}
              onClick={() => setLocation(tab.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full gap-1 transition-colors ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <Icon className={`h-6 w-6 ${isActive ? "fill-current" : ""}`} />
              <span className={`text-xs ${isActive ? "font-semibold" : "font-medium"}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
