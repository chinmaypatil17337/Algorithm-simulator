import { useAnalytics, useSimulationHistory } from "@/hooks/useSimulations";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Activity, Cpu, TrendingUp, Loader2 } from "lucide-react";

export default function Analytics() {
  const { user } = useAuth();
  const { data: analytics, isLoading } = useAnalytics();

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto animate-fade-in flex flex-col items-center justify-center py-20">
        <BarChart3 className="h-12 w-12 text-muted-foreground/40 mb-4" />
        <h3 className="font-semibold text-lg">Sign in to view analytics</h3>
        <p className="text-muted-foreground text-sm mt-1">Track your learning progress</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const stats = [
    { label: "Total Simulations", value: analytics?.totalSimulations || 0, icon: Activity, color: "text-primary" },
    { label: "Most Used Algorithm", value: analytics?.mostUsedAlgorithm || "N/A", icon: Cpu, color: "text-chart-2" },
    { label: "Categories Explored", value: analytics?.categoryBreakdown?.length || 0, icon: TrendingUp, color: "text-chart-3" },
  ];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient">Analytics</span>
        </h1>
        <p className="text-muted-foreground text-sm">Your learning statistics and progress</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-xl font-bold font-mono">{stat.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {analytics?.categoryBreakdown && analytics.categoryBreakdown.length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-sm">Simulations by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.categoryBreakdown.map((cat) => {
                const pct = Math.round((cat.count / (analytics.totalSimulations || 1)) * 100);
                return (
                  <div key={cat.name} className="space-y-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{cat.name}</span>
                      <span className="text-muted-foreground font-mono">{cat.count} ({pct}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-gradient-to-r from-primary to-primary-glow transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {analytics?.algoCounts && Object.keys(analytics.algoCounts).length > 0 && (
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-sm">Algorithm Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.entries(analytics.algoCounts)
                .sort((a, b) => b[1] - a[1])
                .slice(0, 12)
                .map(([name, count]) => (
                  <div key={name} className="rounded-lg bg-muted/50 p-3 text-center">
                    <p className="text-xs font-medium truncate">{name}</p>
                    <p className="text-lg font-bold font-mono text-primary">{count}</p>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
