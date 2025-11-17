import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tractor } from "lucide-react";
import { StatusBadge } from "./status-badge";
import type { Equipment, EquipmentWithSeller } from "@shared/schema";

interface EquipmentCardProps {
  equipment: Equipment | EquipmentWithSeller;
  onBook?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
}

export function EquipmentCard({ equipment, onBook, onEdit, onDelete, showActions }: EquipmentCardProps) {
  const pricePerHour = (equipment.pricePerHour / 100).toFixed(2);
  const sellerName = "seller" in equipment ? equipment.seller.name : null;

  return (
    <Card className="overflow-hidden" data-testid={`card-equipment-${equipment.id}`}>
      <div className="aspect-video bg-muted flex items-center justify-center overflow-hidden">
        {equipment.imageUrl ? (
          <img
            src={equipment.imageUrl}
            alt={equipment.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <Tractor className="h-16 w-16 text-muted-foreground" />
        )}
      </div>
      <CardHeader className="p-4 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xl font-medium line-clamp-1" data-testid={`text-equipment-name-${equipment.id}`}>
            {equipment.name}
          </h3>
          <StatusBadge status={equipment.isAvailable ? "AVAILABLE" : "BOOKED"} />
        </div>
        {equipment.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {equipment.description}
          </p>
        )}
      </CardHeader>
      <CardContent className="p-4 pt-0">
        <div className="space-y-1">
          <p className="text-2xl font-semibold text-primary" data-testid={`text-price-${equipment.id}`}>
            ₹{pricePerHour}/hr
          </p>
          {sellerName && (
            <p className="text-sm text-muted-foreground">
              By {sellerName}
            </p>
          )}
        </div>
      </CardContent>
      {(onBook || showActions) && (
        <CardFooter className="p-4 pt-0 flex gap-2">
          {onBook && equipment.isAvailable && (
            <Button onClick={onBook} className="flex-1" data-testid={`button-book-${equipment.id}`}>
              Book Now
            </Button>
          )}
          {showActions && (
            <>
              {onEdit && (
                <Button onClick={onEdit} variant="outline" className="flex-1" data-testid={`button-edit-${equipment.id}`}>
                  Edit
                </Button>
              )}
              {onDelete && (
                <Button onClick={onDelete} variant="destructive" className="flex-1" data-testid={`button-delete-${equipment.id}`}>
                  Delete
                </Button>
              )}
            </>
          )}
        </CardFooter>
      )}
    </Card>
  );
}
