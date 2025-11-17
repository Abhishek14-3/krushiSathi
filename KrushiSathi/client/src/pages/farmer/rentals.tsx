import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { EquipmentCard } from "@/components/equipment-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tractor } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { z } from "zod";
import type { EquipmentWithSeller, InsertBooking } from "@shared/schema";

const bookingSchema = z.object({
  equipmentId: z.string(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
});

type BookingForm = z.infer<typeof bookingSchema>;

export default function FarmerRentals() {
  const { toast } = useToast();
  const [selectedEquipment, setSelectedEquipment] = useState<EquipmentWithSeller | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const { data: equipment, isLoading } = useQuery<EquipmentWithSeller[]>({
    queryKey: ["/api/equipment"],
  });

  const form = useForm<BookingForm>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      equipmentId: "",
      startDate: "",
      endDate: "",
    },
  });

  const bookingMutation = useMutation({
    mutationFn: async (data: InsertBooking) => {
      const response = await apiRequest("POST", "/api/bookings", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking request sent!",
        description: "The seller will review your request",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/bookings"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Booking failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleBookClick = (eq: EquipmentWithSeller) => {
    setSelectedEquipment(eq);
    form.setValue("equipmentId", eq.id);
    setIsDialogOpen(true);
  };

  const onSubmit = (data: BookingForm) => {
    bookingMutation.mutate({
      equipmentId: data.equipmentId,
      startDate: new Date(data.startDate),
      endDate: new Date(data.endDate),
    });
  };

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Equipment Rentals</h1>
        <p className="text-primary-foreground/90">Book tractors and farming equipment</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="h-96 animate-pulse bg-muted" />
            ))}
          </div>
        ) : equipment && equipment.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipment.map((eq) => (
              <EquipmentCard
                key={eq.id}
                equipment={eq}
                onBook={() => handleBookClick(eq)}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Tractor className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No Equipment Available</h2>
            <p className="text-muted-foreground">
              Check back later for available equipment
            </p>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Book {selectedEquipment?.name}</DialogTitle>
            <DialogDescription>
              Select your rental dates to send a booking request
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-start-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} data-testid="input-end-date" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={bookingMutation.isPending} data-testid="button-confirm-booking">
                  {bookingMutation.isPending ? "Booking..." : "Confirm Booking"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
