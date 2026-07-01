import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import { diskFcfs, sstf, scan, cscan, DiskResult } from "@/lib/disk-algorithms";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  fcfs: {
    definition: "First Come First Served (FCFS) disk scheduling services requests in the order they arrive. The disk head moves to each requested cylinder sequentially. Simple but can result in high total seek time due to unnecessary back-and-forth movement.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(1)",
    advantages: ["Simple and fair", "No starvation", "Easy to implement"],
    disadvantages: ["High seek time", "Wild head movement", "Not efficient for heavy loads"],
    applications: ["Light-load disk systems", "Sequential file access", "Simple embedded storage"],
  },
  sstf: {
    definition: "Shortest Seek Time First (SSTF) selects the request closest to the current head position. It minimizes seek time for each individual move but can cause starvation of distant requests.",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    advantages: ["Lower total seek time than FCFS", "Better throughput", "Good for moderate loads"],
    disadvantages: ["Starvation of far requests", "Not optimal globally", "Overhead of finding nearest request"],
    applications: ["General-purpose disk scheduling", "Database disk access", "File server optimization"],
  },
  scan: {
    definition: "SCAN (Elevator Algorithm) moves the disk head in one direction servicing all requests until the end, then reverses direction. Like an elevator, it sweeps back and forth across the disk.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    advantages: ["No starvation", "Uniform wait time", "Good for heavy loads"],
    disadvantages: ["Requests at edges wait longer", "Unnecessary travel to disk end", "Slightly higher seek than C-SCAN for some patterns"],
    applications: ["General-purpose OS disk scheduling", "Server storage systems", "RAID controllers"],
  },
  cscan: {
    definition: "Circular SCAN (C-SCAN) moves the head in one direction servicing requests, then jumps back to the beginning without servicing and starts again. Provides more uniform wait time than SCAN.",
    timeComplexity: "O(n log n)",
    spaceComplexity: "O(n)",
    advantages: ["Most uniform wait time", "No starvation", "Better than SCAN for fairness"],
    disadvantages: ["Wasted seek on return jump", "Slightly more total seek than SCAN sometimes", "More complex to implement"],
    applications: ["High-performance servers", "Real-time storage systems", "Cloud storage scheduling"],
  },
};

const algorithms = [
  { value: "fcfs", label: "FCFS" },
  { value: "sstf", label: "SSTF" },
  { value: "scan", label: "SCAN" },
  { value: "cscan", label: "C-SCAN" },
];

export default function DiskScheduling() {
  const [algo, setAlgo] = useState("fcfs");
  const [requestsStr, setRequestsStr] = useState("98 183 37 122 14 124 65 67");
  const [head, setHead] = useState(53);
  const [maxCylinder, setMaxCylinder] = useState(199);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [result, setResult] = useState<DiskResult | null>(null);

  const randomize = () => {
    const count = 6 + Math.floor(Math.random() * 6);
    const reqs = Array.from({ length: count }, () => Math.floor(Math.random() * maxCylinder));
    setRequestsStr(reqs.join(" "));
    setHead(Math.floor(Math.random() * maxCylinder));
    setResult(null);
  };

  const run = () => {
    const requests = requestsStr.trim().split(/[\s,]+/).map(Number).filter((n) => !isNaN(n));
    if (requests.length === 0) return;
    let res: DiskResult;
    switch (algo) {
      case "sstf": res = sstf(requests, head); break;
      case "scan": res = scan(requests, head, direction, maxCylinder); break;
      case "cscan": res = cscan(requests, head, maxCylinder); break;
      default: res = diskFcfs(requests, head);
    }
    setResult(res);
  };

  const chartData = result?.sequence.map((pos, i) => ({ step: i, position: pos })) || [];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Disk Scheduling</h1>
          <p className="text-sm text-muted-foreground">Simulate disk head movement algorithms</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}>
          <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
        </Button>
      </div>

      <TheoryPanel title={algorithms.find(a => a.value === algo)?.label || "FCFS"} theory={theoryMap[algo]} />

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
            <Label className="text-xs text-muted-foreground mb-1 block">Head</Label>
            <Input type="number" min={0} value={head} onChange={(e) => setHead(Number(e.target.value))} />
          </div>
          <div className="w-24">
            <Label className="text-xs text-muted-foreground mb-1 block">Max Cyl</Label>
            <Input type="number" min={1} value={maxCylinder} onChange={(e) => setMaxCylinder(Number(e.target.value))} />
          </div>
          {algo === "scan" && (
            <div className="w-32">
              <Label className="text-xs text-muted-foreground mb-1 block">Direction</Label>
              <Select value={direction} onValueChange={(v) => setDirection(v as "left" | "right")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="left">Left</SelectItem>
                  <SelectItem value="right">Right</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="flex-1 min-w-[200px]">
            <Label className="text-xs text-muted-foreground mb-1 block">Requests (space-separated)</Label>
            <Input value={requestsStr} onChange={(e) => setRequestsStr(e.target.value)} className="font-mono text-xs" />
          </div>
          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        </div>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in">
          <div className="flex flex-wrap gap-3">
            <div className="stat-badge bg-primary/10 text-primary">
              Total Seek Time: {result.totalSeekTime}
            </div>
            <div className="stat-badge bg-info/10 text-info">
              Requests Served: {result.sequence.length - 1}
            </div>
          </div>

          {/* Seek sequence */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-3">Seek Sequence</h3>
            <div className="flex flex-wrap gap-1 font-mono text-sm">
              {result.sequence.map((pos, i) => (
                <span key={i} className="flex items-center gap-1">
                  <span className={`px-2 py-0.5 rounded ${i === 0 ? "bg-primary/20 text-primary font-bold" : "bg-secondary text-secondary-foreground"}`}>
                    {pos}
                  </span>
                  {i < result.sequence.length - 1 && <span className="text-muted-foreground">→</span>}
                </span>
              ))}
            </div>
          </div>

          {/* Chart */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-3">Head Movement Graph</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="step" label={{ value: "Step", position: "insideBottom", offset: -5 }} className="text-xs" />
                <YAxis domain={[0, maxCylinder]} label={{ value: "Cylinder", angle: -90, position: "insideLeft" }} className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                  }}
                />
                <Line
                  type="linear"
                  dataKey="position"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  dot={{ fill: "hsl(var(--primary))", r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
