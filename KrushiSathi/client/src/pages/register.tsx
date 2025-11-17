import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/lib/auth";
import { Tractor, Users, Package } from "lucide-react";
import type { InsertUser } from "@shared/schema";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["FARMER", "SELLER", "LABORER"], {
    required_error: "Please select a role",
  }),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { setUser } = useAuth();
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      password: "",
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: InsertUser) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      const result = await response.json();
      return result as { user: any; token: string };
    },
    onSuccess: (data) => {
      localStorage.setItem("token", data.token);
      setUser(data.user);
      toast({
        title: "Account created successfully!",
        description: "Welcome to Krushi Sathi",
      });
      if (data.user.role === "FARMER") setLocation("/farmer/dashboard");
      else if (data.user.role === "SELLER") setLocation("/seller/dashboard");
      else if (data.user.role === "LABORER") setLocation("/laborer/jobs");
    },
    onError: (error: Error) => {
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegisterForm) => {
    registerMutation.mutate(data);
  };

  const roles = [
    {
      value: "FARMER",
      icon: Tractor,
      title: "Farmer",
      description: "Book equipment and hire labor",
      color: "text-green-600 dark:text-green-500",
      bgColor: "bg-green-500/10",
      borderColor: "border-green-500/50",
    },
    {
      value: "SELLER",
      icon: Package,
      title: "Equipment Seller",
      description: "Rent out farming equipment",
      color: "text-blue-600 dark:text-blue-500",
      bgColor: "bg-blue-500/10",
      borderColor: "border-blue-500/50",
    },
    {
      value: "LABORER",
      icon: Users,
      title: "Laborer",
      description: "Find work opportunities",
      color: "text-orange-600 dark:text-orange-500",
      bgColor: "bg-orange-500/10",
      borderColor: "border-orange-500/50",
    },
  ];

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl">Create Account</CardTitle>
          <CardDescription>Join Krushi Sathi to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-base font-semibold">Select Your Role</FormLabel>
                    <FormControl>
                      <div className="grid grid-cols-1 gap-3">
                        {roles.map((role) => {
                          const Icon = role.icon;
                          const isSelected = selectedRole === role.value;
                          return (
                            <button
                              key={role.value}
                              type="button"
                              onClick={() => {
                                setSelectedRole(role.value);
                                field.onChange(role.value);
                              }}
                              data-testid={`button-role-${role.value.toLowerCase()}`}
                              className={`relative p-4 rounded-lg border-2 transition-all text-left hover-elevate ${
                                isSelected
                                  ? `${role.borderColor} ${role.bgColor}`
                                  : "border-border bg-card"
                              }`}
                            >
                              <div className="flex items-center gap-4">
                                <div className={`${role.bgColor} w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0`}>
                                  <Icon className={`h-6 w-6 ${role.color}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <h3 className="font-semibold text-base mb-1">
                                    {role.title}
                                  </h3>
                                  <p className="text-sm text-muted-foreground">
                                    {role.description}
                                  </p>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Enter your full name"
                        className="h-12"
                        data-testid="input-name"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="tel"
                        placeholder="Enter your phone number"
                        className="h-12"
                        data-testid="input-phone"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        type="password"
                        placeholder="Create a password"
                        className="h-12"
                        data-testid="input-password"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full h-12 text-base"
                disabled={registerMutation.isPending}
                data-testid="button-submit"
              >
                {registerMutation.isPending ? "Creating Account..." : "Create Account"}
              </Button>
            </form>
          </Form>

          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              Already have an account?{" "}
              <button
                onClick={() => setLocation("/login")}
                className="text-primary hover:underline font-medium"
                data-testid="button-login-link"
              >
                Login here
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
