import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Play, SkipForward, RotateCcw, ChevronLeft, ChevronRight } from "lucide-react";
import { SyncStep, simulateProducerConsumer, simulateDiningPhilosophers, simulateReadersWriters } from "@/lib/sync-algorithms";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";

const theoryMap: Record<string, TheoryData> = {
  "producer-consumer": {
    definition: "The Producer-Consumer problem is a classic synchronization problem where producers generate data and place it in a shared buffer, while consumers remove and process it. Semaphores (mutex, empty, full) coordinate access to prevent race conditions and buffer overflow/underflow.",
    timeComplexity: "O(n) per operation",
    spaceComplexity: "O(buffer size)",
    advantages: ["Models real-world data pipelines", "Demonstrates semaphore usage clearly", "Foundation for concurrent programming"],
    disadvantages: ["Deadlock possible if semaphores misused", "Buffer size limits throughput", "Complex with multiple producers/consumers"],
    applications: ["Print spooler systems", "Message queues (RabbitMQ, Kafka)", "Video streaming buffers"],
  },
  "dining-philosophers": {
    definition: "Five philosophers sit around a table with forks between them. Each needs two forks to eat. The challenge is to design a protocol that prevents deadlock (all waiting) and starvation (some never eat). Demonstrates resource allocation problems.",
    timeComplexity: "O(n) per cycle",
    spaceComplexity: "O(n)",
    advantages: ["Classic demonstration of deadlock concepts", "Shows resource ordering solutions", "Applicable to many real scenarios"],
    disadvantages: ["Naive solutions easily deadlock", "Starvation possible without fairness", "Complex to solve optimally"],
    applications: ["Database lock management", "Network resource sharing", "Concurrent file access"],
  },
  "readers-writers": {
    definition: "Multiple readers can read shared data simultaneously, but writers need exclusive access. The challenge is to allow maximum concurrency while ensuring data consistency. Uses read-count tracking and mutex semaphores.",
    timeComplexity: "O(1) per read/write",
    spaceComplexity: "O(1)",
    advantages: ["Allows concurrent reads for performance", "Ensures write consistency", "Flexible priority policies"],
    disadvantages: ["Writer starvation in readers-priority", "Reader starvation in writers-priority", "Complex fairness implementations"],
    applications: ["Database read/write locks", "File system access control", "Cache coherence protocols"],
  },
};

const algorithms = [
  { value: "producer-consumer", label: "Producer–Consumer" },
  { value: "dining-philosophers", label: "Dining Philosophers" },
  { value: "readers-writers", label: "Readers–Writers" },
];

const stateColors: Record<string, string> = {
  idle: "bg-muted text-muted-foreground",
  thinking: "bg-info/15 text-info",
  hungry: "bg-warning/15 text-warning",
  eating: "bg-success/15 text-success",
  producing: "bg-primary/15 text-primary",
  produced: "bg-success/15 text-success",
  consuming: "bg-primary/15 text-primary",
  consumed: "bg-success/15 text-success",
  waiting: "bg-warning/15 text-warning",
  reading: "bg-info/15 text-info",
  writing: "bg-destructive/15 text-destructive",
};

export default function ProcessSync() {
  const [algo, setAlgo] = useState("producer-consumer");
  const [param1, setParam1] = useState(2);
  const [param2, setParam2] = useState(2);
  const [totalSteps, setTotalSteps] = useState(12);
  const [bufferSize, setBufferSize] = useState(3);
  const [steps, setSteps] = useState<SyncStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);

  const run = () => {
    let result: SyncStep[];
    switch (algo) {
      case "dining-philosophers":
        result = simulateDiningPhilosophers(param1, totalSteps);
        break;
      case "readers-writers":
        result = simulateReadersWriters(param1, param2, totalSteps);
        break;
      default:
        result = simulateProducerConsumer(bufferSize, param1, param2, totalSteps);
    }
    setSteps(result);
    setCurrentStep(0);
  };

  const step = steps[currentStep];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="section-title">Process Synchronization</h1>
        <p className="text-sm text-muted-foreground">Visualize classic synchronization problems with semaphores</p>
      </div>

      <TheoryPanel title={algorithms.find(a => a.value === algo)?.label || "Producer–Consumer"} theory={theoryMap[algo]} />

      {/* Controls */}
      <div className="algo-card space-y-4">
        <div className="flex flex-wrap gap-4 items-end">
          <div className="w-56">
            <Label className="text-xs text-muted-foreground mb-1 block">Problem</Label>
            <Select value={algo} onValueChange={(v) => { setAlgo(v); setSteps([]); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {algorithms.map((a) => (
                  <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {algo === "producer-consumer" && (
            <>
              <div className="w-28">
                <Label className="text-xs text-muted-foreground mb-1 block">Producers</Label>
                <Input type="number" min={1} max={5} value={param1} onChange={(e) => setParam1(Number(e.target.value))} />
              </div>
              <div className="w-28">
                <Label className="text-xs text-muted-foreground mb-1 block">Consumers</Label>
                <Input type="number" min={1} max={5} value={param2} onChange={(e) => setParam2(Number(e.target.value))} />
              </div>
              <div className="w-28">
                <Label className="text-xs text-muted-foreground mb-1 block">Buffer Size</Label>
                <Input type="number" min={1} max={10} value={bufferSize} onChange={(e) => setBufferSize(Number(e.target.value))} />
              </div>
            </>
          )}
          {algo === "dining-philosophers" && (
            <div className="w-32">
              <Label className="text-xs text-muted-foreground mb-1 block">Philosophers</Label>
              <Input type="number" min={3} max={7} value={param1} onChange={(e) => setParam1(Number(e.target.value))} />
            </div>
          )}
          {algo === "readers-writers" && (
            <>
              <div className="w-28">
                <Label className="text-xs text-muted-foreground mb-1 block">Readers</Label>
                <Input type="number" min={1} max={5} value={param1} onChange={(e) => setParam1(Number(e.target.value))} />
              </div>
              <div className="w-28">
                <Label className="text-xs text-muted-foreground mb-1 block">Writers</Label>
                <Input type="number" min={1} max={5} value={param2} onChange={(e) => setParam2(Number(e.target.value))} />
              </div>
            </>
          )}

          <div className="w-24">
            <Label className="text-xs text-muted-foreground mb-1 block">Steps</Label>
            <Input type="number" min={5} max={30} value={totalSteps} onChange={(e) => setTotalSteps(Number(e.target.value))} />
          </div>

          <Button onClick={run} className="gap-1.5">
            <Play className="h-3.5 w-3.5" /> Run
          </Button>
        </div>
      </div>

      {steps.length > 0 && step && (
        <div className="space-y-4 animate-fade-in">
          {/* Step navigation */}
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" disabled={currentStep === 0} onClick={() => setCurrentStep(currentStep - 1)}>
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="text-sm font-mono text-muted-foreground">
              Step {currentStep} / {steps.length - 1}
            </span>
            <Button variant="outline" size="sm" disabled={currentStep >= steps.length - 1} onClick={() => setCurrentStep(currentStep + 1)}>
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setCurrentStep(0)}>
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
            <Button variant="outline" size="sm" disabled={currentStep >= steps.length - 1} onClick={() => setCurrentStep(steps.length - 1)}>
              <SkipForward className="h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Description */}
          <div className="algo-card border-primary/30 bg-primary/5">
            <p className="text-sm font-medium">{step.description}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Process/Thread States */}
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Thread States</h3>
              <div className="flex flex-wrap gap-2">
                {Object.entries(step.states).map(([name, state]) => (
                  <div
                    key={name}
                    className={`px-3 py-2 rounded-lg border transition-all duration-300 ${stateColors[state] || "bg-muted text-muted-foreground"} ${
                      step.criticalSection === name ? "ring-2 ring-primary shadow-md" : ""
                    }`}
                  >
                    <div className="font-mono text-xs font-bold">{name}</div>
                    <div className="text-[10px] capitalize mt-0.5">{state}</div>
                  </div>
                ))}
              </div>

              {step.criticalSection && (
                <div className="mt-3 p-2 rounded border border-primary/30 bg-primary/5">
                  <span className="text-xs text-muted-foreground">Critical Section: </span>
                  <span className="text-xs font-mono font-bold text-primary">{step.criticalSection}</span>
                </div>
              )}
            </div>

            {/* Semaphores */}
            {step.semaphores && (
              <div className="algo-card">
                <h3 className="text-sm font-semibold mb-3">Semaphore Panel</h3>
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(step.semaphores).map(([name, value]) => (
                    <div key={name} className="flex items-center justify-between p-2 rounded-lg bg-secondary">
                      <span className="text-xs font-mono text-muted-foreground">{name}</span>
                      <span className={`font-mono text-sm font-bold ${value === 0 ? "text-destructive" : "text-success"}`}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Buffer visualization (Producer-Consumer) */}
          {step.buffer !== undefined && step.bufferMax !== undefined && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">
                Buffer ({step.buffer.length}/{step.bufferMax})
              </h3>
              <div className="flex gap-1.5">
                {Array.from({ length: step.bufferMax }, (_, i) => (
                  <div
                    key={i}
                    className={`frame-cell transition-all duration-300 ${
                      i < step.buffer!.length
                        ? "bg-primary/20 border-primary text-primary font-bold"
                        : "bg-muted border-border text-muted-foreground"
                    }`}
                  >
                    {i < step.buffer!.length ? step.buffer![i] : "—"}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Waiting Queue */}
          {step.waitingQueue && step.waitingQueue.length > 0 && (
            <div className="algo-card border-warning/30 bg-warning/5">
              <h3 className="text-sm font-semibold mb-2">Waiting Queue</h3>
              <div className="flex gap-2">
                {step.waitingQueue.map((name) => (
                  <span key={name} className="stat-badge bg-warning/10 text-warning">{name}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
