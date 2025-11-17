import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { LogOut, Phone, User, Plus, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { insertLaborProfileSchema } from "@shared/schema";
import type { LaborProfile, InsertLaborProfile } from "@shared/schema";
import { z } from "zod";
import { useState } from "react";

const formSchema = insertLaborProfileSchema.extend({
  dailyWage: z.number().min(1, "Daily wage must be greater than 0"),
});

type ProfileForm = z.infer<typeof formSchema>;

export default function LaborerProfile() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const [newSkill, setNewSkill] = useState("");

  const { data: profile, isLoading } = useQuery<LaborProfile>({
    queryKey: ["/api/labor/profile"],
  });

  const form = useForm<ProfileForm>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      skills: [],
      dailyWage: 0,
      isAvailable: true,
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({
        skills: profile.skills,
        dailyWage: profile.dailyWage / 100,
        isAvailable: profile.isAvailable,
      });
    }
  }, [profile, form]);

  const updateMutation = useMutation({
    mutationFn: async (data: InsertLaborProfile) => {
      const response = profile
        ? await apiRequest("PATCH", "/api/labor/profile", data)
        : await apiRequest("POST", "/api/labor/profile", data);
      return await response.json();
    },
    onSuccess: () => {
      toast({
        title: "Profile updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/labor/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/labor"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update profile",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileForm) => {
    updateMutation.mutate({
      ...data,
      dailyWage: Math.round(data.dailyWage * 100),
    });
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      const currentSkills = form.getValues("skills");
      if (!currentSkills.includes(newSkill.trim())) {
        form.setValue("skills", [...currentSkills, newSkill.trim()]);
        setNewSkill("");
      }
    }
  };

  const removeSkill = (skill: string) => {
    const currentSkills = form.getValues("skills");
    form.setValue(
      "skills",
      currentSkills.filter((s) => s !== skill)
    );
  };

  if (!user) return null;

  const initials = user.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Profile</h1>
        <p className="text-primary-foreground/90">Manage your profile and availability</p>
      </div>

      <div className="container max-w-md mx-auto px-4 space-y-6">
        <Card>
          <CardHeader className="text-center pb-4">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarFallback className="text-2xl font-semibold bg-primary/10 text-primary">
                {initials}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl">{user.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <Phone className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Phone</p>
                <p className="font-medium" data-testid="text-phone">{user.phone}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <User className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Role</p>
                <p className="font-medium" data-testid="text-role">{user.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Work Profile</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                <div className="h-12 bg-muted animate-pulse rounded" />
                <div className="h-12 bg-muted animate-pulse rounded" />
                <div className="h-12 bg-muted animate-pulse rounded" />
              </div>
            ) : (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="isAvailable"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between p-4 bg-muted rounded-lg">
                        <div>
                          <FormLabel className="text-base font-semibold">Available for Work</FormLabel>
                          <p className="text-sm text-muted-foreground">
                            Toggle your availability status
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="switch-availability"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="skills"
                    render={() => (
                      <FormItem>
                        <FormLabel>Skills</FormLabel>
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <Input
                              value={newSkill}
                              onChange={(e) => setNewSkill(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  addSkill();
                                }
                              }}
                              placeholder="Add a skill"
                              data-testid="input-skill"
                            />
                            <Button
                              type="button"
                              onClick={addSkill}
                              size="icon"
                              data-testid="button-add-skill"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {form.watch("skills").map((skill) => (
                              <Badge key={skill} variant="secondary" className="text-sm" data-testid={`badge-skill-${skill}`}>
                                {skill}
                                <button
                                  type="button"
                                  onClick={() => removeSkill(skill)}
                                  className="ml-2"
                                  data-testid={`button-remove-skill-${skill}`}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="dailyWage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Daily Wage (₹)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            step="0.01"
                            onChange={(e) => field.onChange(parseFloat(e.target.value))}
                            data-testid="input-daily-wage"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={updateMutation.isPending}
                    data-testid="button-save-profile"
                  >
                    {updateMutation.isPending ? "Saving..." : "Save Profile"}
                  </Button>
                </form>
              </Form>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <Button
              variant="destructive"
              className="w-full"
              onClick={logout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
