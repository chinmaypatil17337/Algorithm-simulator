import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { fractionalKnapsackSteps, jobSequencingSteps, huffmanSteps, KnapsackItem, Job } from "@/lib/greedy-algorithms";

const algoOptions = [
  { value: "knapsack", label: "Fractional Knapsack" },
  { value: "job", label: "Job Sequencing" },
  { value: "huffman", label: "Huffman Coding" },
];

const theories: Record<string, TheoryData> = {
  knapsack: { definition: "Fractional Knapsack allows taking fractions of items to maximize value within a weight capacity. Items are sorted by value/weight ratio.", timeComplexity: "O(n log n)", spaceComplexity: "O(1)", advantages: ["Guaranteed optimal solution", "Simple greedy approach", "Allows fractional items"], disadvantages: ["Not applicable when items can't be divided", "Requires sorting"], applications: ["Resource allocation", "Budget optimization", "Loading cargo"] },
  job: { definition: "Job Sequencing with Deadlines selects jobs to maximize profit. Each job has a deadline and profit; schedule jobs greedily by highest profit first.", timeComplexity: "O(n² )", spaceComplexity: "O(n)", advantages: ["Maximizes total profit", "Simple slot-filling approach"], disadvantages: ["O(n²) without union-find", "Only one job per time slot"], applications: ["Task scheduling", "Manufacturing planning", "Project selection"] },
  huffman: { definition: "Huffman Coding builds an optimal prefix-free binary code by repeatedly merging the two least-frequent symbols into a tree.", timeComplexity: "O(n log n)", spaceComplexity: "O(n)", advantages: ["Optimal prefix codes", "Widely used compression", "Simple construction"], disadvantages: ["Requires frequency data upfront", "Not adaptive"], applications: ["File compression (ZIP, GZIP)", "JPEG/MP3 encoding", "Data transmission"] },
};

export default function GreedyAlgorithms() {
  const [algo, setAlgo] = useState("knapsack");
  const [steps, setSteps] = useState<any[]>([]);
  const [step, setStep] = useState(0);

  // Knapsack state
  const [items, setItems] = useState<KnapsackItem[]>([
    { id: 1, weight: 10, value: 60 }, { id: 2, weight: 20, value: 100 }, { id: 3, weight: 30, value: 120 },
  ]);
  const [capacity, setCapacity] = useState(50);

  // Job state
  const [jobs, setJobs] = useState<Job[]>([
    { id: "J1", deadline: 2, profit: 100 }, { id: "J2", deadline: 1, profit: 19 },
    { id: "J3", deadline: 2, profit: 27 }, { id: "J4", deadline: 1, profit: 25 }, { id: "J5", deadline: 3, profit: 15 },
  ]);

  // Huffman state
  const [huffChars, setHuffChars] = useState("a:5 b:9 c:12 d:13 e:16 f:45");

  const randomize = () => {
    if (algo === "knapsack") {
      const n = 3 + Math.floor(Math.random() * 4);
      setItems(Array.from({ length: n }, (_, i) => ({ id: i + 1, weight: 5 + Math.floor(Math.random() * 30), value: 10 + Math.floor(Math.random() * 100) })));
      setCapacity(20 + Math.floor(Math.random() * 60));
    } else if (algo === "job") {
      const n = 4 + Math.floor(Math.random() * 4);
      setJobs(Array.from({ length: n }, (_, i) => ({ id: `J${i+1}`, deadline: 1 + Math.floor(Math.random() * 4), profit: 10 + Math.floor(Math.random() * 90) })));
    }
    setSteps([]); setStep(0);
  };

  const run = () => {
    let s: any[];
    if (algo === "knapsack") s = fractionalKnapsackSteps(items, capacity);
    else if (algo === "job") s = jobSequencingSteps(jobs);
    else {
      const parsed = huffChars.trim().split(/\s+/).map(p => { const [c, f] = p.split(":"); return { char: c, freq: Number(f) }; }).filter(p => !isNaN(p.freq));
      s = huffmanSteps(parsed);
    }
    setSteps(s); setStep(0);
  };

  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Greedy Algorithms</h1>
          <p className="text-sm text-muted-foreground">Step-by-step greedy strategy visualization</p>
        </div>
        <Button variant="outline" size="sm" onClick={randomize}><Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random</Button>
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

          {algo === "knapsack" && (
            <div className="w-28">
              <Label className="text-xs text-muted-foreground mb-1 block">Capacity</Label>
              <Input type="number" min={1} value={capacity} onChange={e => setCapacity(Number(e.target.value))} />
            </div>
          )}
          {algo === "huffman" && (
            <div className="flex-1 min-w-[200px]">
              <Label className="text-xs text-muted-foreground mb-1 block">Characters (char:freq)</Label>
              <Input value={huffChars} onChange={e => setHuffChars(e.target.value)} className="font-mono text-xs" />
            </div>
          )}
          <Button onClick={run} className="gap-1.5"><Play className="h-3.5 w-3.5" /> Run</Button>
        </div>

        {/* Knapsack items editor */}
        {algo === "knapsack" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-muted-foreground">
                <th className="text-left py-2 px-2 font-medium">Item</th>
                <th className="text-left py-2 px-2 font-medium">Weight</th>
                <th className="text-left py-2 px-2 font-medium">Value</th>
                <th className="text-left py-2 px-2 font-medium">Ratio</th>
              </tr></thead>
              <tbody>{items.map((it, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-1 px-2 font-mono">{it.id}</td>
                  <td className="py-1 px-2"><Input className="w-20 h-8 text-xs" type="number" value={it.weight} onChange={e => { const u = [...items]; u[i] = { ...u[i], weight: Number(e.target.value) }; setItems(u); }} /></td>
                  <td className="py-1 px-2"><Input className="w-20 h-8 text-xs" type="number" value={it.value} onChange={e => { const u = [...items]; u[i] = { ...u[i], value: Number(e.target.value) }; setItems(u); }} /></td>
                  <td className="py-1 px-2 font-mono text-primary">{(it.value / it.weight).toFixed(2)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}

        {/* Job editor */}
        {algo === "job" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b text-muted-foreground">
                <th className="text-left py-2 px-2 font-medium">Job</th>
                <th className="text-left py-2 px-2 font-medium">Deadline</th>
                <th className="text-left py-2 px-2 font-medium">Profit</th>
              </tr></thead>
              <tbody>{jobs.map((j, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-1 px-2 font-mono">{j.id}</td>
                  <td className="py-1 px-2"><Input className="w-20 h-8 text-xs" type="number" value={j.deadline} onChange={e => { const u = [...jobs]; u[i] = { ...u[i], deadline: Number(e.target.value) }; setJobs(u); }} /></td>
                  <td className="py-1 px-2"><Input className="w-20 h-8 text-xs" type="number" value={j.profit} onChange={e => { const u = [...jobs]; u[i] = { ...u[i], profit: Number(e.target.value) }; setJobs(u); }} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          {/* Knapsack viz */}
          {algo === "knapsack" && current.items && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Knapsack State</h3>
              <div className="flex flex-wrap gap-2">
                {current.items.map((it: any, i: number) => (
                  <div key={i} className={`p-3 rounded-lg border-2 text-center min-w-[5rem] transition-all ${it.fraction > 0 ? "border-success bg-success/10" : i === current.currentIdx ? "border-primary bg-primary/10" : "border-border"}`}>
                    <div className="font-bold text-sm">Item {it.id}</div>
                    <div className="text-xs text-muted-foreground">w={it.weight} v={it.value}</div>
                    {it.fraction > 0 && <div className="text-xs font-mono text-success mt-1">{(it.fraction * 100).toFixed(0)}%</div>}
                  </div>
                ))}
              </div>
              <div className="mt-3 flex gap-3">
                <span className="stat-badge bg-primary/10 text-primary">Remaining: {current.remainingCap}/{current.capacity}</span>
                <span className="stat-badge bg-success/10 text-success">Value: {current.totalValue.toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Job viz */}
          {algo === "job" && current.slots && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Time Slots</h3>
              <div className="flex gap-2">
                {current.slots.map((s: string | null, i: number) => (
                  <div key={i} className={`p-4 rounded-lg border-2 text-center min-w-[4rem] transition-all ${s ? "border-success bg-success/10" : "border-border"}`}>
                    <div className="text-xs text-muted-foreground">Slot {i + 1}</div>
                    <div className="font-bold font-mono">{s || "—"}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3"><span className="stat-badge bg-success/10 text-success">Total Profit: {current.totalProfit}</span></div>
            </div>
          )}

          {/* Huffman viz */}
          {algo === "huffman" && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">{current.codes && Object.keys(current.codes).length > 0 ? "Huffman Codes" : "Priority Queue"}</h3>
              {current.codes && Object.keys(current.codes).length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {Object.entries(current.codes).map(([c, code]) => (
                    <div key={c} className="p-3 rounded-lg border bg-accent/20 text-center">
                      <div className="font-bold">{c}</div>
                      <div className="font-mono text-xs text-primary">{code as string}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {current.queue?.map((q: any, i: number) => (
                    <div key={i} className="p-3 rounded-lg border text-center min-w-[4rem]">
                      <div className="font-mono text-xs">{q.char}</div>
                      <div className="font-bold text-primary">{q.freq}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
