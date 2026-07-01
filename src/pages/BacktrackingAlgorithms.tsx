import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { nQueensSteps, subsetSumSteps, graphColoringSteps } from "@/lib/backtracking-algorithms";

const algoOptions = [
  { value: "nqueens", label: "N-Queens" },
  { value: "subset", label: "Sum of Subsets" },
  { value: "coloring", label: "Graph Coloring" },
];

const theories: Record<string, TheoryData> = {
  nqueens: { definition: "Place N queens on an N×N chessboard so that no two queens threaten each other (same row, column, or diagonal).", timeComplexity: "O(N!)", spaceComplexity: "O(N²)", advantages: ["Classic constraint satisfaction", "Demonstrates backtracking power"], disadvantages: ["Exponential worst case", "Slow for large N"], applications: ["Constraint satisfaction", "VLSI testing", "Puzzle solving"] },
  subset: { definition: "Find all subsets of a given set whose elements sum to a target value.", timeComplexity: "O(2ⁿ)", spaceComplexity: "O(n)", advantages: ["Finds all solutions", "Pruning reduces search"], disadvantages: ["Exponential time", "Not practical for large sets"], applications: ["Cryptography", "Resource allocation", "Partition problems"] },
  coloring: { definition: "Assign colors to graph nodes such that no two adjacent nodes share the same color, using minimum colors.", timeComplexity: "O(mⁿ)", spaceComplexity: "O(n)", advantages: ["Exact solution", "Works for any graph"], disadvantages: ["Exponential worst case", "NP-complete in general"], applications: ["Map coloring", "Register allocation", "Scheduling exams"] },
};

const COLOR_CLASSES = ["bg-gantt-p1", "bg-gantt-p2", "bg-gantt-p3", "bg-gantt-p4", "bg-gantt-p5", "bg-gantt-p6"];

export default function BacktrackingAlgorithms() {
  const [algo, setAlgo] = useState("nqueens");
  const [steps, setSteps] = useState<any[]>([]);
  const [step, setStep] = useState(0);

  const [n, setN] = useState(4);
  const [subsetSet, setSubsetSet] = useState("3 5 6 7 2");
  const [subsetTarget, setSubsetTarget] = useState(15);
  const [graphEdges, setGraphEdges] = useState("0-1 0-2 1-2 1-3 2-3");
  const [graphNodes, setGraphNodes] = useState(4);
  const [numColors, setNumColors] = useState(3);

  const run = () => {
    let s: any[];
    if (algo === "nqueens") s = nQueensSteps(n);
    else if (algo === "subset") {
      const set = subsetSet.trim().split(/[\s,]+/).map(Number);
      s = subsetSumSteps(set, subsetTarget);
    } else {
      const edges: [number, number][] = graphEdges.trim().split(/\s+/).map(e => {
        const [a, b] = e.split("-").map(Number);
        return [a, b];
      });
      s = graphColoringSteps(graphNodes, edges, numColors);
    }
    setSteps(s); setStep(0);
  };

  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Backtracking</h1>
          <p className="text-sm text-muted-foreground">N-Queens, Sum of Subsets, Graph Coloring</p>
        </div>
      </div>

      <TheoryPanel title={algoOptions.find(a => a.value === algo)?.label || ""} theory={theories[algo]} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-52">
            <Label className="text-xs text-muted-foreground mb-1 block">Algorithm</Label>
            <Select value={algo} onValueChange={v => { setAlgo(v); setSteps([]); setStep(0); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{algoOptions.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          {algo === "nqueens" && (
            <div className="w-20"><Label className="text-xs text-muted-foreground mb-1 block">N</Label>
              <Input type="number" min={4} max={8} value={n} onChange={e => setN(Number(e.target.value))} /></div>
          )}
          {algo === "subset" && <>
            <div className="flex-1 min-w-[150px]"><Label className="text-xs text-muted-foreground mb-1 block">Set</Label>
              <Input value={subsetSet} onChange={e => setSubsetSet(e.target.value)} className="font-mono text-xs" /></div>
            <div className="w-24"><Label className="text-xs text-muted-foreground mb-1 block">Target</Label>
              <Input type="number" value={subsetTarget} onChange={e => setSubsetTarget(Number(e.target.value))} /></div>
          </>}
          {algo === "coloring" && <>
            <div className="w-20"><Label className="text-xs text-muted-foreground mb-1 block">Nodes</Label>
              <Input type="number" min={2} max={8} value={graphNodes} onChange={e => setGraphNodes(Number(e.target.value))} /></div>
            <div className="w-20"><Label className="text-xs text-muted-foreground mb-1 block">Colors</Label>
              <Input type="number" min={2} max={6} value={numColors} onChange={e => setNumColors(Number(e.target.value))} /></div>
            <div className="flex-1 min-w-[150px]"><Label className="text-xs text-muted-foreground mb-1 block">Edges (a-b)</Label>
              <Input value={graphEdges} onChange={e => setGraphEdges(e.target.value)} className="font-mono text-xs" /></div>
          </>}

          <Button onClick={run} className="gap-1.5"><Play className="h-3.5 w-3.5" /> Run</Button>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          {/* N-Queens board */}
          {algo === "nqueens" && current.board && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Board</h3>
              <div className="inline-grid gap-0.5" style={{ gridTemplateColumns: `repeat(${n}, 3rem)` }}>
                {current.board.flat().map((cell: number, idx: number) => {
                  const r = Math.floor(idx / n), c = idx % n;
                  const isChecking = current.row === r && current.col === c;
                  const isDark = (r + c) % 2 === 1;
                  return (
                    <div key={idx} className={`w-12 h-12 flex items-center justify-center text-lg transition-all rounded-sm ${
                      isChecking && current.action === "place" ? "bg-success/30 ring-2 ring-success" :
                      isChecking && current.action === "remove" ? "bg-destructive/30 ring-2 ring-destructive" :
                      isChecking && current.action === "check" ? "bg-primary/20 ring-2 ring-primary" :
                      isDark ? "bg-muted" : "bg-card"
                    }`}>
                      {cell === 1 ? "♛" : ""}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Subset sum */}
          {algo === "subset" && current.currentSubset !== undefined && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Current Subset</h3>
              <div className="flex gap-2 flex-wrap">
                {current.set.map((v: number, i: number) => (
                  <div key={i} className={`p-3 rounded-lg border-2 text-center min-w-[3rem] transition-all ${
                    current.currentSubset.includes(v) && current.action === "found" ? "border-success bg-success/20" :
                    current.currentSubset.includes(v) ? "border-primary bg-primary/10" :
                    i === current.index ? "border-warning bg-warning/10" : "border-border"
                  }`}>
                    <span className="font-mono font-bold">{v}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-3">
                <span className="stat-badge bg-primary/10 text-primary">Sum: {current.currentSum}</span>
                <span className="stat-badge bg-muted text-muted-foreground">Target: {current.target}</span>
              </div>
            </div>
          )}

          {/* Graph coloring */}
          {algo === "coloring" && current.colors && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Node Colors</h3>
              <div className="flex gap-3 flex-wrap">
                {current.colors.map((c: number, i: number) => (
                  <div key={i} className={`p-4 rounded-full w-14 h-14 flex items-center justify-center border-2 transition-all font-bold ${
                    c > 0 ? `${COLOR_CLASSES[c - 1]} text-primary-foreground border-transparent` :
                    current.node === i ? "border-primary bg-primary/10" : "border-border"
                  }`}>
                    {i}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
