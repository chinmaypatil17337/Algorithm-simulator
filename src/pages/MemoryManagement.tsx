import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play, Plus, Trash2 } from "lucide-react";
import { MemoryBlock, firstFit, bestFit, worstFit, AllocationResult } from "@/lib/memory-algorithms";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  first: {
    definition: "First Fit allocates the first memory block that is large enough to accommodate the process. It scans memory from the beginning and selects the first suitable hole. Fast but can lead to fragmentation at the start of memory.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    advantages: ["Fast allocation", "Simple to implement", "Low overhead"],
    disadvantages: ["External fragmentation at beginning", "May skip better-fitting blocks", "Degrades over time without compaction"],
    applications: ["Simple OS memory managers", "Embedded system allocation", "Real-time systems requiring fast allocation"],
  },
  best: {
    definition: "Best Fit searches all free blocks and allocates the smallest block that is large enough. It minimizes wasted space per allocation but is slower and can create many tiny unusable fragments.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    advantages: ["Minimizes wasted space per allocation", "Better memory utilization", "Good for varying process sizes"],
    disadvantages: ["Slower — scans entire list", "Creates tiny unusable fragments", "May need frequent compaction"],
    applications: ["Database buffer management", "Virtual memory allocation", "Cloud VM placement"],
  },
  worst: {
    definition: "Worst Fit allocates the largest available block to the process. The idea is that the remaining fragment will be large enough to be useful for future allocations. However, it can quickly exhaust large blocks.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    advantages: ["Remaining fragments are larger and usable", "Reduces tiny unusable fragments", "Good when processes are similar-sized"],
    disadvantages: ["Wastes large blocks quickly", "Poor for varied process sizes", "Higher external fragmentation overall"],
    applications: ["Systems with uniform process sizes", "Educational demonstrations", "Simple allocation schemes"],
  },
};

const algorithms = [
  { value: "first", label: "First Fit" },
  { value: "best", label: "Best Fit" },
  { value: "worst", label: "Worst Fit" },
];

const BLOCK_COLORS = [
  "bg-gantt-p1", "bg-gantt-p2", "bg-gantt-p3", "bg-gantt-p4",
  "bg-gantt-p5", "bg-gantt-p6", "bg-gantt-p7", "bg-gantt-p8",
];

export default function MemoryManagement() {
  const [algo, setAlgo] = useState("first");
  const [blocks, setBlocks] = useState<MemoryBlock[]>([
    { id: 1, size: 100, allocated: null },
    { id: 2, size: 500, allocated: null },
    { id: 3, size: 200, allocated: null },
    { id: 4, size: 300, allocated: null },
    { id: 5, size: 600, allocated: null },
  ]);
  const [processSize, setProcessSize] = useState(212);
  const [processName, setProcessName] = useState("P1");
  const [history, setHistory] = useState<{ name: string; size: number; allocated: boolean; blockIdx: number | null }[]>([]);

  const allocate = () => {
    if (!processName || processSize <= 0) return;
    let result: AllocationResult;
    switch (algo) {
      case "best": result = bestFit(blocks, processSize, processName); break;
      case "worst": result = worstFit(blocks, processSize, processName); break;
      default: result = firstFit(blocks, processSize, processName);
    }
    setBlocks(result.blocks);
    setHistory([...history, { name: processName, size: processSize, allocated: result.allocated, blockIdx: result.blockIndex }]);
    // Auto-increment process name
    const num = parseInt(processName.replace(/\D/g, "")) || 0;
    setProcessName(`P${num + 1}`);
  };

  const reset = () => {
    setBlocks(blocks.map((b) => ({ ...b, allocated: null })));
    setHistory([]);
  };

  const randomize = () => {
    const count = 4 + Math.floor(Math.random() * 4);
    const newBlocks: MemoryBlock[] = Array.from({ length: count }, (_, i) => ({
      id: i + 1,
      size: (1 + Math.floor(Math.random() * 10)) * 50,
      allocated: null,
    }));
    setBlocks(newBlocks);
    setHistory([]);
  };

  const totalSize = blocks.reduce((s, b) => s + b.size, 0);
  const allocatedSize = blocks.filter((b) => b.allocated).reduce((s, b) => s + b.size, 0);

  // Build a color map for allocated process names
  const processColors: Record<string, string> = {};
  let colorIdx = 0;
  blocks.forEach((b) => {
    if (b.allocated && !processColors[b.allocated]) {
      processColors[b.allocated] = BLOCK_COLORS[colorIdx % BLOCK_COLORS.length];
      colorIdx++;
    }
  });

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Memory Management</h1>
          <p className="text-sm text-muted-foreground">Visualize memory allocation strategies</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={randomize}>
            <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
          </Button>
          <Button variant="outline" size="sm" onClick={reset}>Reset</Button>
        </div>
      </div>

      <TheoryPanel title={algorithms.find(a => a.value === algo)?.label || "First Fit"} theory={theoryMap[algo]} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-44">
            <Label className="text-xs text-muted-foreground mb-1 block">Algorithm</Label>
            <Select value={algo} onValueChange={setAlgo}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {algorithms.map((a) => (
                  <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-24">
            <Label className="text-xs text-muted-foreground mb-1 block">Process</Label>
            <Input value={processName} onChange={(e) => setProcessName(e.target.value)} className="font-mono text-xs" />
          </div>
          <div className="w-28">
            <Label className="text-xs text-muted-foreground mb-1 block">Size (KB)</Label>
            <Input type="number" min={1} value={processSize} onChange={(e) => setProcessSize(Number(e.target.value))} />
          </div>
          <Button onClick={allocate} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Allocate
          </Button>
        </div>
      </div>

      {/* Memory visualization */}
      <div className="algo-card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold">Memory Blocks</h3>
          <div className="text-xs text-muted-foreground font-mono">
            {allocatedSize}/{totalSize} KB used
          </div>
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {blocks.map((b) => {
            const widthPct = Math.max((b.size / totalSize) * 100, 8);
            return (
              <div
                key={b.id}
                className={`memory-block ${b.allocated ? `${processColors[b.allocated]} text-primary-foreground border-transparent` : "bg-muted border-border"}`}
                style={{ width: `${widthPct}%`, minWidth: "4rem" }}
              >
                <div className="text-center">
                  <div className="font-bold">{b.allocated || "Free"}</div>
                  <div className="text-[10px] opacity-75">{b.size} KB</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Allocation history */}
      {history.length > 0 && (
        <div className="algo-card animate-fade-in">
          <h3 className="text-sm font-semibold mb-3">Allocation History</h3>
          <div className="space-y-1">
            {history.map((h, i) => (
              <div key={i} className={`text-sm font-mono px-3 py-1.5 rounded ${h.allocated ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive"}`}>
                {h.name} ({h.size} KB) → {h.allocated ? `Block ${h.blockIdx! + 1}` : "Not allocated (no fit)"}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
