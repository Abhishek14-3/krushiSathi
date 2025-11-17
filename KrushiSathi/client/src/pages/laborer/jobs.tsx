import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

export default function LaborerJobs() {
  return (
    <div className="pb-20">
      <div className="bg-primary text-primary-foreground p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">Job Requests</h1>
        <p className="text-primary-foreground/90">View work opportunities from farmers</p>
      </div>

      <div className="container max-w-screen-xl mx-auto px-4">
        <Card className="p-12 text-center">
          <Briefcase className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <CardTitle className="text-xl mb-2">No Job Requests Yet</CardTitle>
          <p className="text-muted-foreground">
            Farmers will be able to send you job requests once you complete your profile
          </p>
        </Card>
      </div>
    </div>
  );
}
