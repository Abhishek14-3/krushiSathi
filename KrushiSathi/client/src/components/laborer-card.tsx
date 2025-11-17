import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { StatusBadge } from "./status-badge";
import { Phone } from "lucide-react";
import type { LaborProfileWithUser } from "@shared/schema";

interface LaborerCardProps {
  laborer: LaborProfileWithUser;
  onContact?: () => void;
}

export function LaborerCard({ laborer, onContact }: LaborerCardProps) {
  const dailyWage = (laborer.dailyWage / 100).toFixed(2);
  const initials = laborer.user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <Card data-testid={`card-laborer-${laborer.id}`}>
      <CardHeader className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="text-lg font-semibold bg-primary/10 text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-xl font-medium line-clamp-1" data-testid={`text-laborer-name-${laborer.id}`}>
                {laborer.user.name}
              </h3>
              <StatusBadge status={laborer.isAvailable ? "AVAILABLE" : "OFFLINE"} />
            </div>
            <p className="text-sm text-muted-foreground">
              {laborer.user.phone}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 space-y-3">
        <div className="flex flex-wrap gap-2">
          {laborer.skills.map((skill) => (
            <Badge key={skill} variant="secondary" data-testid={`badge-skill-${skill}`}>
              {skill}
            </Badge>
          ))}
        </div>
        <p className="text-xl font-semibold text-primary" data-testid={`text-wage-${laborer.id}`}>
          ₹{dailyWage}/day
        </p>
      </CardContent>
      {onContact && laborer.isAvailable && (
        <CardFooter className="p-4 pt-0">
          <Button onClick={onContact} className="w-full" data-testid={`button-contact-${laborer.id}`}>
            <Phone className="h-4 w-4 mr-2" />
            Contact
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
