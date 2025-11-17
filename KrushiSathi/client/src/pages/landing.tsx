import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tractor, Users, Package, ArrowRight } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useEffect } from "react";

export default function Landing() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      if (user.role === "FARMER") setLocation("/farmer/dashboard");
      else if (user.role === "SELLER") setLocation("/seller/dashboard");
      else if (user.role === "LABORER") setLocation("/laborer/jobs");
    }
  }, [user, setLocation]);

  const roles = [
    {
      icon: Tractor,
      title: "Farmer",
      description: "Book equipment, hire labor, and shop for farming supplies",
      color: "text-green-600 dark:text-green-500",
      bgColor: "bg-green-500/10",
    },
    {
      icon: Package,
      title: "Equipment Seller",
      description: "Rent out your tractors and farming equipment",
      color: "text-blue-600 dark:text-blue-500",
      bgColor: "bg-blue-500/10",
    },
    {
      icon: Users,
      title: "Laborer",
      description: "Find work opportunities and connect with farmers",
      color: "text-orange-600 dark:text-orange-500",
      bgColor: "bg-orange-500/10",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-screen-xl mx-auto px-4 py-8 md:py-16">
        <div className="text-center mb-12 md:mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Welcome to Krushi Sathi
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-8">
            Your unified agriculture platform connecting farmers, equipment sellers, and skilled laborers
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={() => setLocation("/register")}
              className="text-base"
              data-testid="button-get-started"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => setLocation("/login")}
              className="text-base"
              data-testid="button-login"
            >
              Login
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <Card key={role.title} className="hover-elevate" data-testid={`card-role-${role.title.toLowerCase()}`}>
                <CardHeader className="text-center pb-4">
                  <div className={`${role.bgColor} w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4`}>
                    <Icon className={`h-8 w-8 ${role.color}`} />
                  </div>
                  <CardTitle className="text-2xl">{role.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center text-base">
                    {role.description}
                  </CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="bg-card border border-card-border rounded-lg p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Ready to join?</h2>
          <p className="text-muted-foreground mb-6">
            Create your account and start connecting with the agricultural community
          </p>
          <Button
            size="lg"
            onClick={() => setLocation("/register")}
            data-testid="button-register-bottom"
          >
            Register Now
          </Button>
        </div>
      </div>
    </div>
  );
}
