import { useSimulationHistory } from "@/hooks/useSimulations";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { History, Clock, Cpu, Loader2 } from "lucide-react";
import { format } from "date-fns";

export default function SimulationHistory() {
  const { data: simulations, isLoading } = useSimulationHistory();

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Simulation <span className="text-gradient">History</span>
        </h1>
        <p className="text-muted-foreground text-sm">View all your past algorithm simulations</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !simulations?.length ? (
        <Card className="glass-card">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <History className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="font-semibold text-lg">No simulations yet</h3>
            <p className="text-muted-foreground text-sm mt-1">Run an algorithm simulation to see it here</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3">
          {simulations.map((sim) => (
            <Card key={sim.id} className="glass-card hover:border-primary/20 transition-colors">
              <CardContent className="flex items-center justify-between py-4 px-5">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Cpu className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm">{sim.algorithm_name}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="secondary" className="text-[10px]">{sim.category}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(sim.created_at), "MMM d, yyyy h:mm a")}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  {sim.execution_metrics && typeof sim.execution_metrics === "object" && !Array.isArray(sim.execution_metrics) && (
                    <div className="text-xs text-muted-foreground font-mono">
                      {Object.entries(sim.execution_metrics as Record<string, unknown>).slice(0, 2).map(([k, v]) => (
                        <div key={k}>{k}: {String(v)}</div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
