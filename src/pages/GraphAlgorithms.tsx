import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Shuffle, Play } from "lucide-react";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { dijkstraSteps, primSteps, kruskalSteps, floydWarshallSteps, bellmanFordSteps, Edge } from "@/lib/graph-algorithms";

const algoOptions = [
  { value: "dijkstra", label: "Dijkstra" },
  { value: "prim", label: "Prim's MST" },
  { value: "kruskal", label: "Kruskal's MST" },
  { value: "floyd", label: "Floyd-Warshall" },
  { value: "bellman", label: "Bellman-Ford" },
];

const theories: Record<string, TheoryData> = {
  dijkstra: { definition: "Dijkstra's algorithm finds the shortest path from a source node to all other nodes in a weighted graph with non-negative weights.", timeComplexity: "O((V+E) log V)", spaceComplexity: "O(V)", advantages: ["Optimal for non-negative weights", "Efficient with priority queue"], disadvantages: ["Fails with negative weights", "Greedy — no backtracking"], applications: ["GPS navigation", "Network routing", "Map services"] },
  prim: { definition: "Prim's algorithm builds a Minimum Spanning Tree by greedily adding the cheapest edge connecting MST to a non-MST node.", timeComplexity: "O(E log V)", spaceComplexity: "O(V)", advantages: ["Works well on dense graphs", "Simple implementation"], disadvantages: ["Requires connected graph", "Slower on sparse graphs"], applications: ["Network design", "Cluster analysis", "Circuit layout"] },
  kruskal: { definition: "Kruskal's algorithm builds MST by sorting edges by weight and adding them if they don't form a cycle, using Union-Find.", timeComplexity: "O(E log E)", spaceComplexity: "O(V)", advantages: ["Works well on sparse graphs", "Simple edge-based approach"], disadvantages: ["Requires sorting all edges", "Union-Find overhead"], applications: ["Network design", "Image segmentation", "Approximation algorithms"] },
  floyd: { definition: "Floyd-Warshall computes shortest paths between all pairs of nodes using dynamic programming with intermediate nodes.", timeComplexity: "O(V³)", spaceComplexity: "O(V²)", advantages: ["Handles negative weights", "All-pairs shortest paths", "Simple triple loop"], disadvantages: ["O(V³) — slow for large graphs", "Detects but doesn't handle negative cycles well"], applications: ["Transitive closure", "All-pairs shortest paths", "Network analysis"] },
  bellman: { definition: "Bellman-Ford finds shortest paths from source by relaxing all edges V-1 times. Handles negative weights and detects negative cycles.", timeComplexity: "O(V·E)", spaceComplexity: "O(V)", advantages: ["Handles negative weights", "Detects negative cycles", "Simpler than Dijkstra"], disadvantages: ["Slower than Dijkstra O(VE)", "Not suitable for large graphs"], applications: ["Currency arbitrage detection", "Network routing (RIP)", "Constraint satisfaction"] },
};

const defaultEdges = "0-1:4 0-2:1 1-3:1 2-1:2 2-3:5 3-4:3";

export default function GraphAlgorithms() {
  const [algo, setAlgo] = useState("dijkstra");
  const [nodeCount, setNodeCount] = useState(5);
  const [edgesStr, setEdgesStr] = useState(defaultEdges);
  const [source, setSource] = useState(0);
  const [steps, setSteps] = useState<any[]>([]);
  const [step, setStep] = useState(0);

  const parseEdges = (): Edge[] => {
    return edgesStr.trim().split(/\s+/).map(s => {
      const [nodes, w] = s.split(":");
      const [from, to] = nodes.split("-").map(Number);
      return { from, to, weight: Number(w) };
    }).filter(e => !isNaN(e.from) && !isNaN(e.to) && !isNaN(e.weight));
  };

  const randomize = () => {
    const n = 4 + Math.floor(Math.random() * 3);
    setNodeCount(n);
    const edges: string[] = [];
    for (let i = 0; i < n - 1; i++) edges.push(`${i}-${i+1}:${1 + Math.floor(Math.random() * 9)}`);
    for (let i = 0; i < 2; i++) {
      const a = Math.floor(Math.random() * n), b = Math.floor(Math.random() * n);
      if (a !== b) edges.push(`${a}-${b}:${1 + Math.floor(Math.random() * 9)}`);
    }
    setEdgesStr(edges.join(" "));
    setSource(0);
    setSteps([]); setStep(0);
  };

  const run = () => {
    const edges = parseEdges();
    let s: any[];
    switch (algo) {
      case "prim": s = primSteps(nodeCount, edges); break;
      case "kruskal": s = kruskalSteps(nodeCount, edges); break;
      case "floyd": s = floydWarshallSteps(nodeCount, edges); break;
      case "bellman": s = bellmanFordSteps(nodeCount, edges, source); break;
      default: s = dijkstraSteps(nodeCount, edges, source);
    }
    setSteps(s); setStep(0);
  };

  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step];

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="section-title">Graph Algorithms</h1>
          <p className="text-sm text-muted-foreground">Dijkstra, Prim, Kruskal, Floyd-Warshall, Bellman-Ford</p>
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
          <div className="w-20">
            <Label className="text-xs text-muted-foreground mb-1 block">Nodes</Label>
            <Input type="number" min={2} max={10} value={nodeCount} onChange={e => setNodeCount(Number(e.target.value))} />
          </div>
          {(algo === "dijkstra" || algo === "bellman") && (
            <div className="w-20">
              <Label className="text-xs text-muted-foreground mb-1 block">Source</Label>
              <Input type="number" min={0} max={nodeCount - 1} value={source} onChange={e => setSource(Number(e.target.value))} />
            </div>
          )}
          <div className="flex-1 min-w-[200px]">
            <Label className="text-xs text-muted-foreground mb-1 block">Edges (from-to:weight)</Label>
            <Input value={edgesStr} onChange={e => setEdgesStr(e.target.value)} className="font-mono text-xs" />
          </div>
          <Button onClick={run} className="gap-1.5"><Play className="h-3.5 w-3.5" /> Run</Button>
        </div>
      </div>

      {steps.length > 0 && current && (
        <div className="space-y-4 animate-fade-in">
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />

          {/* Distance table for Dijkstra/Bellman */}
          {(algo === "dijkstra" || algo === "bellman") && current.dist && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">Distance Table</h3>
              <div className="flex gap-2 flex-wrap">
                {current.dist.map((d: number, i: number) => (
                  <div key={i} className={`p-3 rounded-lg border-2 text-center min-w-[4rem] transition-all ${current.current === i ? "border-primary bg-primary/10" : current.visited?.[i] ? "border-success bg-success/10" : "border-border"}`}>
                    <div className="text-xs text-muted-foreground">Node {i}</div>
                    <div className="font-bold font-mono">{d >= 99999 ? "∞" : d}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MST edges for Prim/Kruskal */}
          {(algo === "prim" || algo === "kruskal") && current.mstEdges && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-3">MST Edges</h3>
              <div className="flex gap-2 flex-wrap">
                {current.mstEdges.map((e: Edge, i: number) => (
                  <div key={i} className="p-3 rounded-lg border-2 border-success bg-success/10 text-center">
                    <div className="font-mono font-bold">{e.from}—{e.to}</div>
                    <div className="text-xs text-muted-foreground">w={e.weight}</div>
                  </div>
                ))}
              </div>
              <div className="mt-3"><span className="stat-badge bg-success/10 text-success">Total: {current.totalWeight}</span></div>
            </div>
          )}

          {/* Floyd matrix */}
          {algo === "floyd" && current.dist && (
            <div className="algo-card overflow-x-auto">
              <h3 className="text-sm font-semibold mb-3">Distance Matrix {current.k >= 0 && `(k=${current.k})`}</h3>
              <table className="text-sm font-mono">
                <thead><tr><th className="p-2"></th>{Array.from({ length: nodeCount }, (_, i) => <th key={i} className="p-2 text-muted-foreground">{i}</th>)}</tr></thead>
                <tbody>{current.dist.map((row: number[], i: number) => (
                  <tr key={i}>
                    <td className="p-2 text-muted-foreground font-bold">{i}</td>
                    {row.map((v: number, j: number) => (
                      <td key={j} className={`p-2 text-center ${current.i === i && current.j === j && current.updated ? "bg-primary/20 text-primary font-bold" : ""}`}>
                        {v >= 99999 ? "∞" : v}
                      </td>
                    ))}
                  </tr>
                ))}</tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
