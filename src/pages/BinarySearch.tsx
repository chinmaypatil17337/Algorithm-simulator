import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shuffle, Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel from "@/components/TheoryPanel";
import { binarySearchSteps } from "@/lib/sorting-algorithms";

const theory = {
  definition: "Binary Search is a divide-and-conquer algorithm that finds the position of a target value within a sorted array by repeatedly dividing the search interval in half.",
  timeComplexity: "O(log n)",
  spaceComplexity: "O(1) iterative, O(log n) recursive",
  advantages: ["Very fast for large sorted datasets", "O(log n) time complexity", "Simple to implement"],
  disadvantages: ["Requires sorted input", "Only works on random-access data structures", "Not efficient for small arrays"],
  applications: ["Dictionary lookup", "Database indexing", "Finding boundaries in sorted data"],
};

type SearchStep = { lo: number; hi: number; mid: number; explanation: string; detail: string; found: boolean | null };

export default function BinarySearchPage() {
  const [inputStr, setInputStr] = useState("2 5 8 12 16 23 38 56 72 91");
  const [target, setTarget] = useState(23);
  const [steps, setSteps] = useState<SearchStep[]>([]);
  const [step, setStep] = useState(0);
  const [sortedArr, setSortedArr] = useState<number[]>([]);

  const randomize = () => {
    const len = 8 + Math.floor(Math.random() * 6);
    const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 99) + 1).sort((a, b) => a - b);
    setInputStr(arr.join(" "));
    setTarget(arr[Math.floor(Math.random() * arr.length)]);
    setSteps([]); setStep(0);
  };

  const run = () => {
    const arr = inputStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n)).sort((a, b) => a - b);
    if (arr.length === 0) return;
    setSortedArr(arr);
    const result = binarySearchSteps(arr, target);
    setSteps(result.steps);
    setStep(0);
  };

  const handleStepChange = useCallback((s: number) => {
    setStep(Math.max(0, Math.min(s, steps.length - 1)));
  }, [steps.length]);

  const current = steps[step];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Binary Search</h1>
          <p className="text-sm text-muted-foreground">Step-by-step divide-and-conquer search visualization</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}>
          <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
        </Button>
      </div>

      <TheoryPanel title="Binary Search" theory={theory} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Label className="text-xs text-muted-foreground mb-1 block">Sorted Array (space-separated)</Label>
            <Input value={inputStr} onChange={(e) => setInputStr(e.target.value)} className="font-mono text-xs" />
          </div>
          <div className="w-28">
            <Label className="text-xs text-muted-foreground mb-1 block">Target</Label>
            <Input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} className="font-mono text-xs" />
          </div>
          <Button onClick={run} className="gap-1.5"><Play className="h-3.5 w-3.5" /> Search</Button>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-4">Array Visualization</h3>
            <div className="flex gap-1.5 flex-wrap">
              {sortedArr.map((val, i) => {
                const isLo = i === current.lo;
                const isHi = i === current.hi;
                const isMid = i === current.mid;
                const inRange = i >= current.lo && i <= current.hi;
                const isFound = current.found === true && isMid;

                let borderClass = "border-border";
                let bgClass = "bg-muted/30";
                if (isFound) { borderClass = "border-success"; bgClass = "bg-success/20"; }
                else if (isMid) { borderClass = "border-primary"; bgClass = "bg-primary/20"; }
                else if (!inRange) { bgClass = "bg-muted/10 opacity-40"; }

                return (
                  <motion.div
                    key={i}
                    layout
                    className={`relative border-2 rounded-lg px-3 py-4 font-mono text-sm font-bold text-center min-w-[3rem] transition-all ${borderClass} ${bgClass}`}
                  >
                    {val}
                    <div className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[9px] text-muted-foreground flex gap-0.5">
                      {isLo && <span className="text-info font-bold">lo</span>}
                      {isMid && <span className="text-primary font-bold">mid</span>}
                      {isHi && <span className="text-warning font-bold">hi</span>}
                      {!isLo && !isMid && !isHi && <span>{i}</span>}
                    </div>
                  </motion.div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-8 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-primary" /> Mid</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-info" /> Lo</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-warning" /> Hi</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-success" /> Found</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
