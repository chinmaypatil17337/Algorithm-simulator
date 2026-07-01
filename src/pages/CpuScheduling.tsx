import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Trash2, Plus, Shuffle, Info, Play } from "lucide-react";
import {
  Process, SchedulingResult,
  fcfs, sjfNonPreemptive, roundRobin, priorityNonPreemptive,
} from "@/lib/cpu-algorithms";
import GanttChart from "@/components/GanttChart";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  fcfs: {
    definition: "First Come First Served (FCFS) is the simplest CPU scheduling algorithm. Processes are executed in the order they arrive in the ready queue. It is non-preemptive — once a process starts, it runs to completion.",
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)",
    advantages: ["Simple to understand and implement", "No starvation — every process gets a chance", "Fair in terms of arrival order"],
    disadvantages: ["Convoy effect — short processes wait behind long ones", "High average waiting time", "Not suitable for time-sharing systems"],
    applications: ["Batch processing systems", "Print queue management", "Simple embedded systems"],
  },
  sjf: {
    definition: "Shortest Job First (SJF) selects the process with the smallest burst time. This non-preemptive version runs the selected process to completion. It provides optimal average waiting time among non-preemptive algorithms.",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    advantages: ["Minimum average waiting time", "Better throughput than FCFS", "Efficient for batch systems"],
    disadvantages: ["Starvation of longer processes", "Requires advance knowledge of burst times", "Not practical for interactive systems"],
    applications: ["Batch job scheduling", "Task scheduling in cloud computing", "Compiler job optimization"],
  },
  rr: {
    definition: "Round Robin (RR) assigns a fixed time quantum to each process in circular order. If a process doesn't finish within its quantum, it is preempted and placed at the end of the ready queue.",
    timeComplexity: "O(n × total_burst / quantum)",
    spaceComplexity: "O(n)",
    advantages: ["Fair — equal CPU time for all", "Good response time for short processes", "No starvation"],
    disadvantages: ["High context switching overhead", "Performance depends on quantum size", "Higher average waiting time than SJF"],
    applications: ["Time-sharing operating systems", "Multitasking environments", "Network packet scheduling"],
  },
  priority: {
    definition: "Priority Scheduling assigns a priority number to each process. The CPU is allocated to the highest priority process. This non-preemptive version runs the selected process to completion.",
    timeComplexity: "O(n²)",
    spaceComplexity: "O(n)",
    advantages: ["Important processes get CPU first", "Flexible priority assignment", "Good for real-time systems"],
    disadvantages: ["Starvation of low-priority processes", "Priority inversion problem", "Requires careful priority assignment"],
    applications: ["Real-time operating systems", "Hospital patient scheduling", "Airline boarding systems"],
  },
};

const GANTT_COLORS = [
  "bg-gantt-p1", "bg-gantt-p2", "bg-gantt-p3", "bg-gantt-p4",
  "bg-gantt-p5", "bg-gantt-p6", "bg-gantt-p7", "bg-gantt-p8",
];

const algorithms = [
  { value: "fcfs", label: "FCFS (First Come First Served)" },
  { value: "sjf", label: "SJF (Shortest Job First)" },
  { value: "rr", label: "Round Robin" },
  { value: "priority", label: "Priority (Non-Preemptive)" },
];

export default function CpuScheduling() {
  const [algo, setAlgo] = useState("fcfs");
  const [quantum, setQuantum] = useState(2);
  const [processes, setProcesses] = useState<Process[]>([
    { pid: "P1", arrivalTime: 0, burstTime: 5, priority: 2 },
    { pid: "P2", arrivalTime: 1, burstTime: 3, priority: 1 },
    { pid: "P3", arrivalTime: 2, burstTime: 8, priority: 3 },
    { pid: "P4", arrivalTime: 3, burstTime: 2, priority: 4 },
  ]);
  const [result, setResult] = useState<SchedulingResult | null>(null);

  const addProcess = () => {
    const id = processes.length + 1;
    setProcesses([...processes, { pid: `P${id}`, arrivalTime: 0, burstTime: 1, priority: 1 }]);
  };

  const removeProcess = (i: number) => {
    setProcesses(processes.filter((_, idx) => idx !== i));
  };

  const updateProcess = (i: number, field: keyof Process, value: string | number) => {
    const updated = [...processes];
    if (field === "pid") updated[i] = { ...updated[i], pid: value as string };
    else updated[i] = { ...updated[i], [field]: Number(value) };
    setProcesses(updated);
  };

  const randomize = () => {
    const count = 4 + Math.floor(Math.random() * 4);
    const procs: Process[] = Array.from({ length: count }, (_, i) => ({
      pid: `P${i + 1}`,
      arrivalTime: Math.floor(Math.random() * 10),
      burstTime: 1 + Math.floor(Math.random() * 10),
      priority: 1 + Math.floor(Math.random() * 5),
    }));
    setProcesses(procs);
    setResult(null);
  };

  const run = () => {
    if (processes.length === 0) return;
    let res: SchedulingResult;
    switch (algo) {
      case "sjf": res = sjfNonPreemptive(processes); break;
      case "rr": res = roundRobin(processes, quantum); break;
      case "priority": res = priorityNonPreemptive(processes); break;
      default: res = fcfs(processes);
    }
    setResult(res);
  };

  const colorMap = useMemo(() => {
    const map: Record<string, string> = {};
    processes.forEach((p, i) => { map[p.pid] = GANTT_COLORS[i % GANTT_COLORS.length]; });
    return map;
  }, [processes]);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">CPU Scheduling</h1>
          <p className="text-sm text-muted-foreground">Simulate and compare CPU scheduling algorithms</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={randomize}>
            <Shuffle className="h-3.5 w-3.5 mr-1.5" /> Random
          </Button>
        </div>
      </div>

      <TheoryPanel title={algorithms.find(a => a.value === algo)?.label || "FCFS"} theory={theoryMap[algo]} />

      {/* Controls */}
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
          {algo === "rr" && (
            <div className="w-32">
              <Label className="text-xs text-muted-foreground mb-1 block">Time Quantum</Label>
              <Input type="number" min={1} value={quantum} onChange={(e) => setQuantum(Number(e.target.value))} />
            </div>
          )}
          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run Simulation
          </Button>
        </div>

        {/* Process Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-muted-foreground">
                <th className="text-left py-2 px-2 font-medium">PID</th>
                <th className="text-left py-2 px-2 font-medium">Arrival Time</th>
                <th className="text-left py-2 px-2 font-medium">Burst Time</th>
                {algo === "priority" && <th className="text-left py-2 px-2 font-medium">Priority</th>}
                <th className="py-2 px-2 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {processes.map((p, i) => (
                <tr key={i} className="border-b border-border/50">
                  <td className="py-2 px-2">
                    <Input className="w-20 h-8 font-mono text-xs" value={p.pid} onChange={(e) => updateProcess(i, "pid", e.target.value)} />
                  </td>
                  <td className="py-2 px-2">
                    <Input className="w-20 h-8 font-mono text-xs" type="number" min={0} value={p.arrivalTime} onChange={(e) => updateProcess(i, "arrivalTime", e.target.value)} />
                  </td>
                  <td className="py-2 px-2">
                    <Input className="w-20 h-8 font-mono text-xs" type="number" min={1} value={p.burstTime} onChange={(e) => updateProcess(i, "burstTime", e.target.value)} />
                  </td>
                  {algo === "priority" && (
                    <td className="py-2 px-2">
                      <Input className="w-20 h-8 font-mono text-xs" type="number" min={1} value={p.priority} onChange={(e) => updateProcess(i, "priority", e.target.value)} />
                    </td>
                  )}
                  <td className="py-2 px-2">
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => removeProcess(i)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Button variant="outline" size="sm" onClick={addProcess}>
          <Plus className="h-3.5 w-3.5 mr-1.5" /> Add Process
        </Button>
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4 animate-fade-in">
          {/* Stats */}
          <div className="flex flex-wrap gap-3">
            <div className="stat-badge bg-primary/10 text-primary">
              Avg Waiting: {result.avgWaitingTime.toFixed(2)}
            </div>
            <div className="stat-badge bg-info/10 text-info">
              Avg Turnaround: {result.avgTurnaroundTime.toFixed(2)}
            </div>
          </div>

          {/* Gantt Chart */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-3">Gantt Chart</h3>
            <GanttChart gantt={result.gantt} colorMap={colorMap} />
          </div>

          {/* Metrics Table */}
          <div className="algo-card">
            <h3 className="text-sm font-semibold mb-3">Process Metrics</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-mono">
                <thead>
                  <tr className="border-b text-muted-foreground text-xs">
                    <th className="text-left py-2 px-3">PID</th>
                    <th className="text-right py-2 px-3">AT</th>
                    <th className="text-right py-2 px-3">BT</th>
                    <th className="text-right py-2 px-3">CT</th>
                    <th className="text-right py-2 px-3">TAT</th>
                    <th className="text-right py-2 px-3">WT</th>
                  </tr>
                </thead>
                <tbody>
                  {result.metrics.map((m) => (
                    <tr key={m.pid} className="border-b border-border/50">
                      <td className="py-2 px-3 font-semibold">{m.pid}</td>
                      <td className="text-right py-2 px-3">{m.arrivalTime}</td>
                      <td className="text-right py-2 px-3">{m.burstTime}</td>
                      <td className="text-right py-2 px-3">{m.completionTime}</td>
                      <td className="text-right py-2 px-3">{m.turnaroundTime}</td>
                      <td className="text-right py-2 px-3">{m.waitingTime}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
