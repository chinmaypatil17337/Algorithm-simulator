import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { minimaxSteps, MinimaxStep } from "@/lib/ai-algorithms";

const theory: TheoryData = {
  definition: "Minimax is a decision-making algorithm for two-player zero-sum games. MAX tries to maximize score, MIN tries to minimize. Alpha-Beta pruning skips branches that cannot affect the final decision.",
  timeComplexity: "O(b^d) → O(b^(d/2)) with pruning",
  spaceComplexity: "O(bd)",
  advantages: ["Optimal play guaranteed", "Alpha-beta reduces search space exponentially", "Complete for finite games"],
  disadvantages: ["Exponential time without pruning", "Requires evaluation function", "Full tree for complex games impractical"],
  applications: ["Chess engines", "Tic-tac-toe", "Connect Four", "Go (with MCTS)"],
};

export default function AIMinimax() {
  const [treeStr, setTreeStr] = useState("3,5,6,9,1,2,0,-1");
  const [steps, setSteps] = useState<MinimaxStep[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const tree = treeStr.split(",").map(Number);
    setSteps(minimaxSteps(tree)); setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step];

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Minimax & <span className="text-gradient">Alpha-Beta</span></h1>
      <TheoryPanel title="Minimax with Alpha-Beta Pruning" theory={theory} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div><Label>Leaf values (comma-separated, power-of-2 count)</Label><Input value={treeStr} onChange={e => setTreeStr(e.target.value)} className="font-mono" /></div>
          <Button onClick={run}>Run</Button>
        </CardContent>
      </Card>
      {steps.length > 0 && current && (
        <>
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-lg bg-muted/50">
                  <span className="text-xs text-muted-foreground">Node</span>
                  <p className="font-mono font-bold">{current.node || "root"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <span className="text-xs text-muted-foreground">Type</span>
                  <p className="font-mono font-bold">{current.isMax ? "MAX ▲" : "MIN ▼"}</p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <span className="text-xs text-muted-foreground">α / β</span>
                  <p className="font-mono font-bold">{current.alpha === -Infinity ? "-∞" : current.alpha} / {current.beta === Infinity ? "∞" : current.beta}</p>
                </div>
                <div className={`p-3 rounded-lg ${current.pruned ? "bg-destructive/10" : "bg-primary/10"}`}>
                  <span className="text-xs text-muted-foreground">Value</span>
                  <p className="font-mono font-bold text-primary">{current.value ?? "?"} {current.pruned && "✂️ PRUNED"}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {treeStr.split(",").map((v, i) => (
                  <div key={i} className="w-10 h-10 rounded flex items-center justify-center text-sm font-mono bg-muted border">{v}</div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
