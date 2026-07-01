import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { knapsack01Steps, lcsSteps, mcmSteps } from "@/lib/dp-algorithms";

const algoOptions = [
  { value: "knapsack", label: "0/1 Knapsack" },
  { value: "lcs", label: "LCS" },
  { value: "mcm", label: "Matrix Chain Multiplication" },
];

const theories: Record<string, TheoryData> = {
  knapsack: { definition: "0/1 Knapsack uses DP to find the maximum value subset of items that fits within a weight capacity. Each item is either taken or not.", timeComplexity: "O(nW)", spaceComplexity: "O(nW)", advantages: ["Optimal solution guaranteed", "Handles discrete items", "Pseudo-polynomial time"], disadvantages: ["Not truly polynomial", "Large table for big W", "Only binary choices"], applications: ["Resource allocation", "Portfolio optimization", "Cargo loading"] },
  lcs: { definition: "Longest Common Subsequence finds the longest sequence that appears in both strings in order (not necessarily contiguous).", timeComplexity: "O(mn)", spaceComplexity: "O(mn)", advantages: ["Optimal substructure", "Widely applicable", "Clean DP formulation"], disadvantages: ["O(mn) space", "Backtracking needed for actual sequence"], applications: ["Diff tools (git diff)", "DNA sequence alignment", "Spell checking"] },
  mcm: { definition: "Matrix Chain Multiplication finds the optimal parenthesization that minimizes scalar multiplications when multiplying a chain of matrices.", timeComplexity: "O(n³)", spaceComplexity: "O(n²)", advantages: ["Saves massive computation", "Classic interval DP", "Optimal split finding"], disadvantages: ["O(n³) time", "Complex backtracking for parenthesization"], applications: ["Scientific computing", "Compiler optimization", "Dynamic programming teaching"] },
};

export default function DPAlgorithms() {
  const [algo, setAlgo] = useState("knapsack");
  const [steps, setSteps] = useState<any[]>([]);
  const [step, setStep] = useState(0);

  // Knapsack
  const [weights, setWeights] = useState("2 3 4 5");
  const [values, setValues] = useState("3 4 5 6");
  const [capacity, setCapacity] = useState(5);

  // LCS
  const [strA, setStrA] = useState("ABCBDAB");
  const [strB, setStrB] = useState("BDCAB");

  // MCM
  const [dims, setDims] = useState("10 30 5 60");

  const run = () => {
    let s: any[];
    if (algo === "knapsack") {
      const w = weights.trim().split(/[\s,]+/).map(Number);
      const v = values.trim().split(/[\s,]+/).map(Number);
      s = knapsack01Steps(w, v, capacity);
    } else if (algo === "lcs") {
      s = lcsSteps(strA, strB);
    } else {
      const d = dims.trim().split(/[\s,]+/).map(Number);
      s = mcmSteps(d);
    }
    setSteps(s); setStep(0);
  };

  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Dynamic Programming</h1>
          <p className="text-sm text-muted-foreground">0/1 Knapsack, LCS, Matrix Chain Multiplication</p>
        </div>
      </div>

      <TheoryPanel title={algoOptions.find(a => a.value === algo)?.label || ""} theory={theories[algo]} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-56">
            <Label className="text-xs text-muted-foreground mb-1 block">Algorithm</Label>
            <Select value={algo} onValueChange={v => { setAlgo(v); setSteps([]); setStep(0); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{algoOptions.map(a => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
            </Select>
          </div>

          {algo === "knapsack" && <>
            <div className="flex-1 min-w-[120px]"><Label className="text-xs text-muted-foreground mb-1 block">Weights</Label><Input value={weights} onChange={e => setWeights(e.target.value)} className="font-mono text-xs" /></div>
            <div className="flex-1 min-w-[120px]"><Label className="text-xs text-muted-foreground mb-1 block">Values</Label><Input value={values} onChange={e => setValues(e.target.value)} className="font-mono text-xs" /></div>
            <div className="w-24"><Label className="text-xs text-muted-foreground mb-1 block">Capacity</Label><Input type="number" min={1} value={capacity} onChange={e => setCapacity(Number(e.target.value))} /></div>
          </>}

          {algo === "lcs" && <>
            <div className="flex-1 min-w-[100px]"><Label className="text-xs text-muted-foreground mb-1 block">String A</Label><Input value={strA} onChange={e => setStrA(e.target.value)} className="font-mono text-xs" /></div>
            <div className="flex-1 min-w-[100px]"><Label className="text-xs text-muted-foreground mb-1 block">String B</Label><Input value={strB} onChange={e => setStrB(e.target.value)} className="font-mono text-xs" /></div>
          </>}

          {algo === "mcm" && (
            <div className="flex-1 min-w-[200px]"><Label className="text-xs text-muted-foreground mb-1 block">Dimensions</Label><Input value={dims} onChange={e => setDims(e.target.value)} className="font-mono text-xs" placeholder="10 30 5 60" /></div>
          )}

          <Button onClick={run} className="gap-1.5"><Play className="h-3.5 w-3.5" /> Run</Button>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          {/* DP Table */}
          {current.dp && (
            <div className="algo-card overflow-x-auto">
              <h3 className="text-sm font-semibold mb-3">DP Table</h3>
              <table className="text-xs font-mono border-collapse">
                <tbody>{current.dp.map((row: number[], i: number) => (
                  <tr key={i}>{row.map((v: number, j: number) => (
                    <td key={j} className={`border border-border p-1.5 text-center min-w-[2rem] transition-all ${
                      current.i === i && current.j === j ? "bg-primary/20 text-primary font-bold" :
                      current.match && current.i === i && current.j === j ? "bg-success/20 text-success" :
                      v > 0 ? "bg-accent/30" : ""
                    }`}>
                      {v === Infinity ? "∞" : v}
                    </td>
                  ))}</tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
