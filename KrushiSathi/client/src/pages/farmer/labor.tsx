import { useQuery } from "@tanstack/react-query";
import { LaborerCard } from "@/components/laborer-card";
import { Card } from "@/components/ui/card";
import { Users } from "lucide-react";
import type { LaborProfileWithUser } from "@shared/schema";

export default function FarmerLabor() {
  const { data: laborers, isLoading } = useQuery<LaborProfileWithUser[]>({
    queryKey: ["/api/labor"],
  });

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Hire Labor</h1>
        <p className="text-primary-foreground/90">Find skilled workers for your farm</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-64 animate-pulse bg-muted" />
            ))}
          </div>
        ) : laborers && laborers.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {laborers.map((laborer) => (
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
          <Card className="p-12 text-center">
            <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No Laborers Available</h2>
            <p className="text-muted-foreground">
              Check back later for available workers
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
