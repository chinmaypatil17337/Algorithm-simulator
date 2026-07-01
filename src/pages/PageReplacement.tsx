import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import { fifo, lru, optimal, PageResult } from "@/lib/page-algorithms";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  fifo: {
    definition: "First In First Out (FIFO) replaces the oldest page in memory when a page fault occurs. It maintains a queue of pages — the page that entered first is removed first. Simple but can suffer from Belady's anomaly.",
    timeComplexity: "O(n × f)",
    spaceComplexity: "O(f)",
    advantages: ["Simple to implement", "Low overhead", "Easy to understand"],
    disadvantages: ["Belady's anomaly — more frames can cause more faults", "Doesn't consider page usage frequency", "Poor performance for locality-based access"],
    applications: ["Simple OS page management", "Cache eviction in basic systems", "Buffer management"],
  },
  lru: {
    definition: "Least Recently Used (LRU) replaces the page that has not been used for the longest time. It assumes pages used recently will be used again soon (temporal locality). Does not suffer from Belady's anomaly.",
    timeComplexity: "O(n × f)",
    spaceComplexity: "O(f)",
    advantages: ["No Belady's anomaly", "Good performance with temporal locality", "Widely used in practice"],
    disadvantages: ["Higher implementation overhead (tracking usage)", "Requires hardware support or approximations", "Expensive for large frame counts"],
    applications: ["Virtual memory management", "Web browser caching", "Database buffer pools"],
  },
  optimal: {
    definition: "Optimal Page Replacement (OPT) replaces the page that will not be used for the longest time in the future. It gives the minimum possible page faults but requires future knowledge, making it impractical. Used as a benchmark.",
    timeComplexity: "O(n × f × n)",
    spaceComplexity: "O(f)",
    advantages: ["Minimum possible page faults", "Best theoretical performance", "Good benchmark for comparison"],
    disadvantages: ["Requires future knowledge — not implementable", "Only useful for analysis", "Cannot be used in real-time systems"],
    applications: ["Performance benchmarking", "Algorithm comparison studies", "Theoretical analysis of paging"],
  },
};

const algorithms = [
  { value: "fifo", label: "FIFO" },
  { value: "lru", label: "LRU" },
  { value: "optimal", label: "Optimal" },
];

export default function PageReplacement() {
  const [algo, setAlgo] = useState("fifo");
  const [pagesStr, setPagesStr] = useState("7 0 1 2 0 3 0 4 2 3 0 3 2");
  const [frameCount, setFrameCount] = useState(3);
  const [result, setResult] = useState<PageResult | null>(null);

  const randomize = () => {
    const len = 10 + Math.floor(Math.random() * 8);
    const pages = Array.from({ length: len }, () => Math.floor(Math.random() * 8));
    setPagesStr(pages.join(" "));
    setResult(null);
  };

  const run = () => {
    const pages = pagesStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    if (pages.length === 0) return;
    let res: PageResult;
    switch (algo) {
      case "lru": res = lru(pages, frameCount); break;
      case "optimal": res = optimal(pages, frameCount); break;
      default: res = fifo(pages, frameCount);
    }
    setResult(res);
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Page Replacement</h1>
          <p className="text-sm text-muted-foreground">Visualize page replacement algorithms step-by-step</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}>
          <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
        </Button>
      </div>

      <TheoryPanel title={algorithms.find(a => a.value === algo)?.label || "FIFO"} theory={theoryMap[algo]} />

      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-56">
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
            <Label className="text-xs text-muted-foreground mb-1 block">Frames</Label>
            <Input type="number" min={1} max={10} value={frameCount} onChange={(e) => setFrameCount(Number(e.target.value))} />
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label className="text-xs text-muted-foreground mb-1 block">Page Reference String (space-separated)</Label>
            <Input value={pagesStr} onChange={(e) => setPagesStr(e.target.value)} className="font-mono text-xs" placeholder="7 0 1 2 0 3 0 4" />
          </div>
          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        </div>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap gap-3">
            <div className="stat-badge bg-destructive/10 text-destructive">
              Page Faults: {result.totalFaults}
            </div>
            <div className="stat-badge bg-success/10 text-success">
              Hits: {result.totalHits}
            </div>
            <div className="stat-badge bg-info/10 text-info">
              Fault Rate: {(result.faultRate * 100).toFixed(1)}%
            </div>
          </div>

          <div className="algo-card overflow-x-auto">
            <h3 className="text-sm font-semibold mb-3">Frame Visualization</h3>
            <div className="inline-flex gap-1">
              {/* Header column */}
              <div className="flex flex-col gap-1 mr-2">
                <div className="h-8 flex items-center text-xs text-muted-foreground font-medium">Page</div>
                {Array.from({ length: frameCount }, (_, i) => (
                  <div key={i} className="frame-cell border-muted-foreground/20 text-xs text-muted-foreground">
                    F{i}
                  </div>
                ))}
                <div className="h-6 flex items-center text-xs text-muted-foreground font-medium mt-1">Status</div>
              </div>

              {result.steps.map((step, i) => (
                <div key={i} className="flex flex-col gap-1 items-center">
                  <div className="h-8 flex items-center font-mono text-sm font-bold">{step.page}</div>
                  {step.frames.map((f, fi) => (
                    <div
                      key={fi}
                      className={`frame-cell ${
                        step.fault
                          ? f === step.page ? "frame-cell-fault" : "border-border"
                          : f === step.page ? "frame-cell-hit" : "border-border"
                      }`}
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      {f !== null ? f : "—"}
                    </div>
                  ))}
                  <div className={`h-6 flex items-center text-xs font-bold mt-1 ${step.fault ? "text-destructive" : "text-success"}`}>
                    {step.fault ? "F" : "H"}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
