import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { EquipmentCard } from "@/components/equipment-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Package, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertEquipmentSchema } from "@shared/schema";
import type { Equipment, InsertEquipment } from "@shared/schema";
import { z } from "zod";

const formSchema = insertEquipmentSchema.extend({
  pricePerHour: z.number().min(1, "Price must be greater than 0"),
});

type EquipmentForm = z.infer<typeof formSchema>;

export default function SellerEquipment() {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<Equipment | null>(null);

  const { data: equipment, isLoading } = useQuery<Equipment[]>({
    queryKey: ["/api/seller/equipment"],
  });

  const form = useForm<EquipmentForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
      pricePerHour: 0,
      imageUrl: "",
      isAvailable: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertEquipment) => {
      const response = await apiRequest("POST", "/api/equipment", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Equipment added successfully!",
      });
      setIsDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/seller/equipment"] });
      queryClient.invalidateQueries({ queryKey: ["/api/equipment"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to add equipment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: InsertEquipment }) => {
      const response = await apiRequest("PATCH", `/api/equipment/${id}`, data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Equipment updated successfully!",
      });
      setIsDialogOpen(false);
      setEditingEquipment(null);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/seller/equipment"] });
      queryClient.invalidateQueries({ queryKey: ["/api/equipment"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update equipment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest("DELETE", `/api/equipment/${id}`, undefined);
      return response.status === 204 ? null : await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Equipment deleted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/seller/equipment"] });
      queryClient.invalidateQueries({ queryKey: ["/api/equipment"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to delete equipment",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleAdd = () => {
    setEditingEquipment(null);
    form.reset({
      name: "",
      description: "",
      pricePerHour: 0,
      imageUrl: "",
      isAvailable: true,
    });
    setIsDialogOpen(true);
  };

  const handleEdit = (eq: Equipment) => {
    setEditingEquipment(eq);
    form.reset({
      name: eq.name,
      description: eq.description || "",
      pricePerHour: eq.pricePerHour / 100,
      imageUrl: eq.imageUrl || "",
      isAvailable: eq.isAvailable,
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this equipment?")) {
      deleteMutation.mutate(id);
    }
  };

  const onSubmit = (data: EquipmentForm) => {
    const equipmentData: InsertEquipment = {
      ...data,
      pricePerHour: Math.round(data.pricePerHour * 100),
    };

    if (editingEquipment) {
      updateMutation.mutate({ id: editingEquipment.id, data: equipmentData });
    } else {
      createMutation.mutate(equipmentData);
    }
  };

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Equipment</h1>
            <p className="text-primary-foreground/90">Manage your equipment inventory</p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            onClick={handleAdd}
            data-testid="button-add-equipment-top"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Equipment
          </Button>
        </div>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-96 animate-pulse bg-muted" />
            ))}
          </div>
        ) : equipment && equipment.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {equipment.map((eq) => (
              <EquipmentCard
                key={eq.id}
                equipment={eq}
                showActions
                onEdit={() => handleEdit(eq)}
                onDelete={() => handleDelete(eq.id)}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Package className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">No Equipment Yet</h2>
            <p className="text-muted-foreground mb-6">
              Add your first equipment to start receiving bookings
            </p>
            <Button onClick={handleAdd} data-testid="button-add-first">
              <Plus className="h-4 w-4 mr-2" />
              Add Equipment
            </Button>
          </Card>
        )}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingEquipment ? "Edit Equipment" : "Add Equipment"}</DialogTitle>
            <DialogDescription>
              {editingEquipment ? "Update equipment details" : "Add new equipment for rental"}
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Equipment Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., John Deere Tractor" data-testid="input-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Equipment details" data-testid="input-description" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="pricePerHour"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price per Hour (₹)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="number"
                        step="0.01"
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
                        data-testid="input-price"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL (Optional)</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://example.com/image.jpg" data-testid="input-image-url" />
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
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  data-testid="button-save"
                >
                  {editingEquipment ? "Update" : "Add"} Equipment
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
