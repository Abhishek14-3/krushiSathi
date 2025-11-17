import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Package, Calendar, TrendingUp, Plus } from "lucide-react";
import { useLocation } from "wouter";
import type { Equipment, BookingWithDetails } from "@shared/schema";

export default function SellerDashboard() {
  const [, setLocation] = useLocation();

  const { data: equipment } = useQuery<Equipment[]>({
    queryKey: ["/api/seller/equipment"],
  });

  const { data: bookings } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/seller/bookings"],
  });

  const totalEquipment = equipment?.length || 0;
  const activeBookings = bookings?.filter(b => b.status === "APPROVED").length || 0;
  const pendingRequests = bookings?.filter(b => b.status === "PENDING").length || 0;

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Seller Dashboard</h1>
        <p className="text-primary-foreground/90">Manage your equipment and bookings</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card data-testid="card-stat-equipment">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Package className="h-4 w-4" />
                Total Equipment
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-stat-equipment">{totalEquipment}</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-bookings">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Active Bookings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-stat-bookings">{activeBookings}</p>
            </CardContent>
          </Card>

          <Card data-testid="card-stat-pending">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Pending Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold" data-testid="text-stat-pending">{pendingRequests}</p>
            </CardContent>
          </Card>
        </div>

        <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/seller/equipment")}>
          <CardContent className="p-8 text-center">
            <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Plus className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Add Equipment</h2>
            <p className="text-muted-foreground mb-4">
              List your tractors and equipment for rental
            </p>
            <Button data-testid="button-add-equipment">
              Add New Equipment
            </Button>
          </CardContent>
        </Card>

        {pendingRequests > 0 && (
          <Card className="border-orange-500/50 bg-orange-500/5">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-1">
                    You have {pendingRequests} pending booking {pendingRequests === 1 ? 'request' : 'requests'}
                  </h3>
                  <p className="text-muted-foreground">
                    Review and respond to booking requests
                  </p>
                </div>
                <Button onClick={() => setLocation("/seller/bookings")} data-testid="button-view-requests">
                  View Requests
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
