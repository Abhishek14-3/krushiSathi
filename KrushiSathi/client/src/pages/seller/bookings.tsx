import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import { Calendar, Check, X } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { BookingWithDetails } from "@shared/schema";

export default function SellerBookings() {
  const { toast } = useToast();

  const { data: bookings, isLoading } = useQuery<BookingWithDetails[]>({
    queryKey: ["/api/seller/bookings"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "APPROVED" | "REJECTED" }) => {
      const response = await apiRequest("PATCH", `/api/bookings/${id}/status`, { status });
      return await response.json();
    },
    onSuccess: (_, variables) => {
      toast({
        title: `Booking ${variables.status.toLowerCase()}`,
        description: `You have ${variables.status.toLowerCase()} the booking request`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/bookings"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update booking",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleApprove = (id: string) => {
    updateStatusMutation.mutate({ id, status: "APPROVED" });
  };

  const handleReject = (id: string) => {
    if (confirm("Are you sure you want to reject this booking?")) {
      updateStatusMutation.mutate({ id, status: "REJECTED" });
    }
  };

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Booking Requests</h1>
        <p className="text-primary-foreground/90">Manage your equipment bookings</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-48 animate-pulse bg-muted" />
            ))}
          </div>
        ) : bookings && bookings.length > 0 ? (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <Card key={booking.id} data-testid={`card-booking-${booking.id}`}>
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="text-xl mb-2">{booking.equipment.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">
                        Requested by {booking.farmer.name}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Phone: {booking.farmer.phone}
                      </p>
                    </div>
                    <StatusBadge status={booking.status} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">
                      {format(new Date(booking.startDate), "MMM dd, yyyy")} - {format(new Date(booking.endDate), "MMM dd, yyyy")}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Requested on {format(new Date(booking.createdAt), "MMM dd, yyyy")}
                  </div>
                </CardContent>
                {booking.status === "PENDING" && (
                  <CardFooter className="flex gap-3">
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={() => handleReject(booking.id)}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-reject-${booking.id}`}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button
                      className="flex-1"
                      onClick={() => handleApprove(booking.id)}
                      disabled={updateStatusMutation.isPending}
                      data-testid={`button-approve-${booking.id}`}
                    >
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                  </CardFooter>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Calendar className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No Booking Requests</h2>
            <p className="text-muted-foreground">
              You'll see booking requests from farmers here
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
