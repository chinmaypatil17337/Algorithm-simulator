import { useLeaderboard } from "@/hooks/useSimulations";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Trophy, Medal, Loader2 } from "lucide-react";

export default function Leaderboard() {
  const { data: entries, isLoading } = useLeaderboard();

  const getRankIcon = (i: number) => {
    if (i === 0) return <Trophy className="h-4 w-4 text-yellow-500" />;
    if (i === 1) return <Medal className="h-4 w-4 text-gray-400" />;
    if (i === 2) return <Medal className="h-4 w-4 text-amber-600" />;
    return <span className="text-xs font-mono text-muted-foreground w-4 text-center">{i + 1}</span>;
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          <span className="text-gradient">Leaderboard</span>
        </h1>
        <p className="text-muted-foreground text-sm">Top algorithm performance scores</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !entries?.length ? (
        <Card className="glass-card">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Trophy className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="font-semibold text-lg">No scores yet</h3>
            <p className="text-muted-foreground text-sm mt-1">Run simulations to appear on the leaderboard</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="glass-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">Rank</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Algorithm</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Metric</TableHead>
                <TableHead className="text-right">Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry, i) => (
                <TableRow key={entry.id} className={i < 3 ? "bg-primary/5" : ""}>
                  <TableCell>{getRankIcon(i)}</TableCell>
                  <TableCell className="font-medium">
                    {(entry as any).profiles?.display_name || "Anonymous"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{entry.algorithm_name}</TableCell>
                  <TableCell><Badge variant="secondary" className="text-[10px]">{entry.category}</Badge></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{entry.metric_name}</TableCell>
                  <TableCell className="text-right font-mono font-bold">{Number(entry.score).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
