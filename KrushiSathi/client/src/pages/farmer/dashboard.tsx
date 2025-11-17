import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EquipmentCard } from "@/components/equipment-card";
import { LaborerCard } from "@/components/laborer-card";
import { Cloud, CloudRain, Sun, Tractor, Users, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import type { EquipmentWithSeller, LaborProfileWithUser } from "@shared/schema";

export default function FarmerDashboard() {
  const [, setLocation] = useLocation();

  const { data: equipment, isLoading: equipmentLoading } = useQuery<EquipmentWithSeller[]>({
    queryKey: ["/api/equipment"],
  });

  const { data: laborers, isLoading: laborersLoading } = useQuery<LaborProfileWithUser[]>({
    queryKey: ["/api/labor"],
  });

  const nearbyEquipment = equipment?.filter(e => e.isAvailable).slice(0, 3) || [];
  const availableLaborers = laborers?.filter(l => l.isAvailable).slice(0, 3) || [];

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
        <p className="text-primary-foreground/90">Welcome to Krushi Sathi</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4 space-y-6">
        <Card data-testid="card-weather">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl flex items-center gap-2">
              <Sun className="h-6 w-6 text-yellow-500" />
              Today's Weather
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-4xl font-bold">28°C</p>
                <p className="text-muted-foreground">Partly Cloudy</p>
              </div>
              <Cloud className="h-16 w-16 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/farmer/rentals")} data-testid="card-browse-equipment">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Tractor className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">Browse Equipment</h3>
                  <p className="text-sm text-muted-foreground">Rent tractors & tools</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate cursor-pointer" onClick={() => setLocation("/farmer/labor")} data-testid="card-find-labor">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="bg-orange-500/10 w-12 h-12 rounded-lg flex items-center justify-center">
                  <Users className="h-6 w-6 text-orange-600 dark:text-orange-500" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">Find Labor</h3>
                  <p className="text-sm text-muted-foreground">Hire skilled workers</p>
                </div>
                <ArrowRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Nearby Equipment</h2>
            <Button variant="ghost" onClick={() => setLocation("/farmer/rentals")} data-testid="button-view-all-equipment">
              View All
            </Button>
          </div>
          {equipmentLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="h-96 animate-pulse bg-muted" />
              ))}
            </div>
          ) : nearbyEquipment.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {nearbyEquipment.map((eq) => (
                <EquipmentCard
                  key={eq.id}
                  equipment={eq}
                  onBook={() => setLocation(`/farmer/rentals?book=${eq.id}`)}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Tractor className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No equipment available at the moment</p>
            </Card>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Available Laborers</h2>
            <Button variant="ghost" onClick={() => setLocation("/farmer/labor")} data-testid="button-view-all-laborers">
              View All
            </Button>
          </div>
          {laborersLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="h-48 animate-pulse bg-muted" />
              ))}
            </div>
          ) : availableLaborers.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableLaborers.map((laborer) => (
                <LaborerCard
                  key={laborer.id}
                  laborer={laborer}
                  onContact={() => {
                    window.location.href = `tel:${laborer.user.phone}`;
                  }}
                />
              ))}
            </div>
          ) : (
            <Card className="p-8 text-center">
              <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">No laborers available at the moment</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
