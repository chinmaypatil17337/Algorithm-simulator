import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { SortStep, bubbleSortSteps, mergeSortSteps, quickSortSteps } from "@/lib/sorting-algorithms";

const algorithms = [
  { value: "bubble", label: "Bubble Sort" },
  { value: "merge", label: "Merge Sort" },
  { value: "quick", label: "Quick Sort" },
];

const theories: Record<string, TheoryData> = {
  bubble: {
    definition: "Bubble Sort repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted.",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(1)",
    advantages: ["Simple to understand and implement", "In-place sorting (no extra memory)", "Stable sort"],
    disadvantages: ["Very slow for large datasets", "O(n²) comparisons in worst case", "Not suitable for real-world use"],
    applications: ["Educational purposes", "Small datasets", "Nearly sorted data detection"],
  },
  merge: {
    definition: "Merge Sort is a divide-and-conquer algorithm that divides the input array into two halves, recursively sorts them, and then merges the two sorted halves.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    advantages: ["Guaranteed O(n log n) time", "Stable sort", "Parallelizable"],
    disadvantages: ["Requires O(n) extra space", "Not in-place", "Slower than Quick Sort in practice"],
    applications: ["External sorting", "Linked list sorting", "Inversion counting"],
  },
  quick: {
    definition: "Quick Sort picks a 'pivot' element and partitions the array around it, placing smaller elements before and larger elements after the pivot, then recursively sorts the sub-arrays.",
    timeComplexity: "O(n log n) avg, O(n²) worst",
    spaceComplexity: "O(log n)",
    advantages: ["Fastest in practice for most inputs", "In-place (low memory)", "Cache-friendly"],
    disadvantages: ["O(n²) worst case (bad pivot)", "Not stable", "Recursive stack overhead"],
    applications: ["General purpose sorting", "Database query optimization", "Numerical computations"],
  },
};

export default function SortingVisualizer() {
  const [algo, setAlgo] = useState("bubble");
  const [inputStr, setInputStr] = useState("38 27 43 3 9 82 10");
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [step, setStep] = useState(0);

  const randomize = () => {
    const len = 6 + Math.floor(Math.random() * 6);
    const arr = Array.from({ length: len }, () => Math.floor(Math.random() * 99) + 1);
    setInputStr(arr.join(" "));
    setSteps([]);
    setStep(0);
  };

  const run = () => {
    const arr = inputStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    if (arr.length < 2) return;
    let s: SortStep[];
    switch (algo) {
      case "merge": s = mergeSortSteps(arr); break;
      case "quick": s = quickSortSteps(arr); break;
      default: s = bubbleSortSteps(arr);
    }
    setSteps(s);
    setStep(0);
  };

  const handleStepChange = useCallback((s: number) => {
    setStep(Math.max(0, Math.min(s, steps.length - 1)));
  }, [steps.length]);

  const current = steps[step];
  const maxVal = current ? Math.max(...current.array) : 1;

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Sorting Algorithms</h1>
          <p className="text-sm text-muted-foreground">Visualize sorting step-by-step with explanations</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}>
          <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
        </Button>
      </div>

      <TheoryPanel title={algorithms.find((a) => a.value === algo)?.label || ""} theory={theories[algo]} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-48">
            <Label className="text-xs text-muted-foreground mb-1 block">Algorithm</Label>
            <Select value={algo} onValueChange={(v) => { setAlgo(v); setSteps([]); setStep(0); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {algorithms.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label className="text-xs text-muted-foreground mb-1 block">Array (space-separated)</Label>
            <Input value={inputStr} onChange={(e) => setInputStr(e.target.value)} className="font-mono text-xs" />
          </div>
          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />

          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          {/* Bar visualization */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-4">Array State</h3>
            <div className="flex items-end gap-1.5 h-48">
              {current.array.map((val, i) => {
                const height = (val / maxVal) * 100;
                const isComparing = current.comparing.includes(i);
                const isSwapping = current.swapping.includes(i);
                const isSorted = current.sorted.includes(i);

                let bg = "bg-muted-foreground/30";
                if (isSorted) bg = "bg-success";
                else if (isSwapping) bg = "bg-destructive";
                else if (isComparing) bg = "bg-primary";

                return (
                  <motion.div
                    key={i}
                    className="flex-1 flex flex-col items-center gap-1"
                    layout
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  >
                    <span className="text-[10px] font-mono text-muted-foreground">{val}</span>
                    <motion.div
                      className={`w-full rounded-t-sm ${bg} transition-colors duration-200`}
                      style={{ height: `${height}%` }}
                      layout
                    />
                    <span className="text-[9px] font-mono text-muted-foreground">{i}</span>
                  </motion.div>
                );
              })}
            </div>
            <div className="flex gap-4 mt-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-primary" /> Comparing</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-destructive" /> Swapping</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-success" /> Sorted</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
