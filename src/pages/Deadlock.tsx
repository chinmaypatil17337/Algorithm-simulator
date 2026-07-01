import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, Shuffle, ShieldCheck, ShieldAlert } from "lucide-react";
import { BankerInput, BankerResult, DeadlockDetectionResult, bankersAlgorithm, detectDeadlock } from "@/lib/deadlock-algorithms";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  banker: {
    definition: "Banker's Algorithm is a deadlock avoidance algorithm that checks whether granting a resource request will leave the system in a safe state. It maintains Allocation, Max, Need, and Available matrices. A safe state means there exists at least one sequence in which all processes can finish.",
    timeComplexity: "O(n² × m)",
    spaceComplexity: "O(n × m)",
    advantages: ["Prevents deadlock before it occurs", "Guarantees safe resource allocation", "Systematic and predictable"],
    disadvantages: ["Requires advance knowledge of max needs", "Conservative — may deny safe requests", "Overhead for each resource request"],
    applications: ["Banking systems (loan approval)", "OS resource management", "Cloud resource provisioning"],
  },
  detection: {
    definition: "Deadlock Detection determines whether the current system state has a deadlock. It uses a similar approach to Banker's but checks if existing allocations can complete. If some processes cannot finish with available resources, they are deadlocked.",
    timeComplexity: "O(n² × m)",
    spaceComplexity: "O(n × m)",
    advantages: ["No advance max knowledge needed", "Identifies exact deadlocked processes", "Less conservative than avoidance"],
    disadvantages: ["Only detects — doesn't prevent", "Recovery needed after detection", "Periodic detection adds overhead"],
    applications: ["Database transaction management", "Distributed system monitoring", "OS process management"],
  },
};

export default function Deadlock() {
  const [mode, setMode] = useState<"banker" | "detection">("banker");
  const [processCount, setProcessCount] = useState(5);
  const [resourceCount, setResourceCount] = useState(3);
  const [available, setAvailable] = useState<number[]>([3, 3, 2]);
  const [allocation, setAllocation] = useState<number[][]>([
    [0, 1, 0], [2, 0, 0], [3, 0, 2], [2, 1, 1], [0, 0, 2],
  ]);
  const [max, setMax] = useState<number[][]>([
    [7, 5, 3], [3, 2, 2], [9, 0, 2], [2, 2, 2], [4, 3, 3],
  ]);
  const [bankerResult, setBankerResult] = useState<BankerResult | null>(null);
  const [detectionResult, setDetectionResult] = useState<DeadlockDetectionResult | null>(null);

  const resizeMatrices = (p: number, r: number) => {
    setProcessCount(p);
    setResourceCount(r);
    setAvailable(Array.from({ length: r }, (_, j) => available[j] ?? 0));
    setAllocation(Array.from({ length: p }, (_, i) =>
      Array.from({ length: r }, (_, j) => allocation[i]?.[j] ?? 0)
    ));
    setMax(Array.from({ length: p }, (_, i) =>
      Array.from({ length: r }, (_, j) => max[i]?.[j] ?? 0)
    ));
  };

  const updateCell = (
    matrix: "allocation" | "max",
    row: number,
    col: number,
    value: number
  ) => {
    if (matrix === "allocation") {
      const copy = allocation.map((r) => [...r]);
      copy[row][col] = value;
      setAllocation(copy);
    } else {
      const copy = max.map((r) => [...r]);
      copy[row][col] = value;
      setMax(copy);
    }
  };

  const run = () => {
    const input: BankerInput = { processes: processCount, resources: resourceCount, available, allocation, max };
    if (mode === "banker") {
      setBankerResult(bankersAlgorithm(input));
      setDetectionResult(null);
    } else {
      setDetectionResult(detectDeadlock(input));
      setBankerResult(null);
    }
  };

  const randomize = () => {
    const p = processCount;
    const r = resourceCount;
    const totalRes = Array.from({ length: r }, () => 3 + Math.floor(Math.random() * 8));
    const alloc = Array.from({ length: p }, () =>
      Array.from({ length: r }, (_, j) => Math.floor(Math.random() * (totalRes[j] / p + 1)))
    );
    const mx = alloc.map((row) =>
      row.map((a, j) => a + Math.floor(Math.random() * (totalRes[j] - a + 1)))
    );
    const avail = totalRes.map((t, j) => t - alloc.reduce((s, row) => s + row[j], 0));
    setAvailable(avail.map((v) => Math.max(v, 0)));
    setAllocation(alloc);
    setMax(mx);
    setBankerResult(null);
    setDetectionResult(null);
  };

  // Need matrix
  const need = allocation.map((row, i) => row.map((a, j) => max[i][j] - a));

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Deadlock Simulator</h1>
          <p className="text-sm text-muted-foreground">Banker's Algorithm & Deadlock Detection</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}>
          <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
        </Button>
      </div>

      <TheoryPanel title={mode === "banker" ? "Banker's Algorithm" : "Deadlock Detection"} theory={theoryMap[mode]} />

      {/* Config */}
      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-44">
            <Label className="text-xs text-muted-foreground mb-1 block">Mode</Label>
            <Select value={mode} onValueChange={(v) => setMode(v as "banker" | "detection")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="banker">Banker's Algorithm</SelectItem>
                <SelectItem value="detection">Deadlock Detection</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="w-28">
            <Label className="text-xs text-muted-foreground mb-1 block">Processes</Label>
            <Input type="number" min={2} max={8} value={processCount} onChange={(e) => resizeMatrices(Number(e.target.value), resourceCount)} />
          </div>
          <div className="w-28">
            <Label className="text-xs text-muted-foreground mb-1 block">Resources</Label>
            <Input type="number" min={1} max={6} value={resourceCount} onChange={(e) => resizeMatrices(processCount, Number(e.target.value))} />
          </div>
          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Analyze
          </Button>
        </div>

        {/* Available */}
        <div>
          <Label className="text-xs text-muted-foreground mb-1 block">Available Resources</Label>
          <div className="flex gap-2">
            {available.map((v, j) => (
              <div key={j} className="text-center">
                <div className="text-[10px] text-muted-foreground font-mono mb-0.5">R{j}</div>
                <Input
                  className="w-14 h-8 text-center font-mono text-xs"
                  type="number"
                  min={0}
                  value={v}
                  onChange={(e) => { const a = [...available]; a[j] = Number(e.target.value); setAvailable(a); }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matrices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Allocation */}
        <div className="algo-card">
          <h3 className="text-sm font-semibold mb-3">Allocation Matrix</h3>
          <MatrixEditor
            rows={processCount}
            cols={resourceCount}
            data={allocation}
            onChange={(r, c, v) => updateCell("allocation", r, c, v)}
          />
        </div>

        {/* Max */}
        <div className="algo-card">
          <h3 className="text-sm font-semibold mb-3">Max Matrix</h3>
          <MatrixEditor
            rows={processCount}
            cols={resourceCount}
            data={max}
            onChange={(r, c, v) => updateCell("max", r, c, v)}
          />
        </div>

        {/* Need (auto-calculated) */}
        <div className="algo-card border-primary/20">
          <h3 className="text-sm font-semibold mb-3">Need Matrix <span className="text-xs text-muted-foreground font-normal">(auto)</span></h3>
          <table className="text-xs font-mono">
            <thead>
              <tr>
                <th className="px-2 py-1 text-muted-foreground"></th>
                {Array.from({ length: resourceCount }, (_, j) => (
                  <th key={j} className="px-2 py-1 text-muted-foreground">R{j}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {need.map((row, i) => (
                <tr key={i}>
                  <td className="px-2 py-1 font-semibold text-muted-foreground">P{i}</td>
                  {row.map((v, j) => (
                    <td key={j} className={`px-2 py-1 text-center ${v < 0 ? "text-destructive font-bold" : ""}`}>
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Results */}
      {bankerResult && (
        <div className="space-y-4 animate-fade-in">
          <div className={`algo-card flex items-center gap-3 ${bankerResult.safe ? "border-success/30 bg-success/5" : "border-destructive/30 bg-destructive/5"}`}>
            {bankerResult.safe ? (
              <ShieldCheck className="h-6 w-6 text-success shrink-0" />
            ) : (
              <ShieldAlert className="h-6 w-6 text-destructive shrink-0" />
            )}
            <div>
              <h3 className={`font-semibold ${bankerResult.safe ? "text-success" : "text-destructive"}`}>
                {bankerResult.safe ? "SAFE STATE" : "UNSAFE STATE — Potential Deadlock"}
              </h3>
              {bankerResult.safe && (
                <p className="text-sm font-mono mt-1">
                  Safe Sequence: {bankerResult.safeSequence.join(" → ")}
                </p>
              )}
            </div>
          </div>

          {/* Steps */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-3">Execution Steps</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs font-mono">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left py-2 px-2">Process</th>
                    <th className="text-left py-2 px-2">Work</th>
                    <th className="text-left py-2 px-2">Need</th>
                    <th className="text-left py-2 px-2">Alloc</th>
                    <th className="text-center py-2 px-2">Can Finish?</th>
                    <th className="text-left py-2 px-2">Work After</th>
                  </tr>
                </thead>
                <tbody>
                  {bankerResult.steps.map((s, i) => (
                    <tr key={i} className={`border-b border-border/50 ${s.canFinish ? "bg-success/5" : "bg-destructive/5"}`}>
                      <td className="py-1.5 px-2 font-semibold">{s.process}</td>
                      <td className="py-1.5 px-2">[{s.work.join(", ")}]</td>
                      <td className="py-1.5 px-2">[{s.need.join(", ")}]</td>
                      <td className="py-1.5 px-2">[{s.allocation.join(", ")}]</td>
                      <td className={`py-1.5 px-2 text-center font-bold ${s.canFinish ? "text-success" : "text-destructive"}`}>
                        {s.canFinish ? "✓" : "✗"}
                      </td>
                      <td className="py-1.5 px-2">[{s.workAfter.join(", ")}]</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {detectionResult && (
        <div className="space-y-4 animate-fade-in">
          <div className={`algo-card flex items-center gap-3 ${detectionResult.isDeadlocked ? "border-destructive/30 bg-destructive/5" : "border-success/30 bg-success/5"}`}>
            {detectionResult.isDeadlocked ? (
              <ShieldAlert className="h-6 w-6 text-destructive shrink-0" />
            ) : (
              <ShieldCheck className="h-6 w-6 text-success shrink-0" />
            )}
            <div>
              <h3 className={`font-semibold ${detectionResult.isDeadlocked ? "text-destructive" : "text-success"}`}>
                {detectionResult.isDeadlocked ? "DEADLOCK DETECTED" : "No Deadlock"}
              </h3>
              {detectionResult.isDeadlocked && (
                <p className="text-sm mt-1">
                  Deadlocked processes: <span className="font-mono font-bold">{detectionResult.deadlocked.join(", ")}</span>
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {detectionResult.notDeadlocked.length > 0 && (
              <div className="algo-card">
                <h3 className="text-sm font-semibold mb-2 text-success">Not Deadlocked</h3>
                <div className="flex flex-wrap gap-2">
                  {detectionResult.notDeadlocked.map((p) => (
                    <span key={p} className="stat-badge bg-success/10 text-success">{p}</span>
                  ))}
                </div>
              </div>
            )}
            {detectionResult.deadlocked.length > 0 && (
              <div className="algo-card">
                <h3 className="text-sm font-semibold mb-2 text-destructive">Deadlocked</h3>
                <div className="flex flex-wrap gap-2">
                  {detectionResult.deadlocked.map((p) => (
                    <span key={p} className="stat-badge bg-destructive/10 text-destructive">{p}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function MatrixEditor({
  rows, cols, data, onChange,
}: {
  rows: number; cols: number;
  data: number[][];
  onChange: (row: number, col: number, value: number) => void;
}) {
  return (
    <table className="text-xs font-mono">
      <thead>
        <tr>
          <th className="px-1 py-1 text-muted-foreground"></th>
          {Array.from({ length: cols }, (_, j) => (
            <th key={j} className="px-1 py-1 text-muted-foreground">R{j}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, i) => (
          <tr key={i}>
            <td className="px-1 py-1 font-semibold text-muted-foreground">P{i}</td>
            {Array.from({ length: cols }, (_, j) => (
              <td key={j} className="px-1 py-0.5">
                <Input
                  className="w-12 h-7 text-center font-mono text-xs p-0"
                  type="number"
                  min={0}
                  value={data[i]?.[j] ?? 0}
                  onChange={(e) => onChange(i, j, Number(e.target.value))}
                />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
