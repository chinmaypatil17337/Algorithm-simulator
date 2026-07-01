import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { bfsSteps, dfsSteps, SearchStep, aStarSteps, AStarStep } from "@/lib/ai-algorithms";

const theories: Record<string, TheoryData> = {
  bfs: { definition: "BFS explores all nodes at current depth before moving deeper. Uses a queue (FIFO). Guarantees shortest path in unweighted graphs.", timeComplexity: "O(V+E)", spaceComplexity: "O(V)", advantages: ["Optimal for unweighted", "Complete"], disadvantages: ["High memory usage", "Slow for deep goals"], applications: ["Shortest path", "Web crawlers", "Social networks"] },
  dfs: { definition: "DFS explores as deep as possible along each branch before backtracking. Uses a stack (LIFO).", timeComplexity: "O(V+E)", spaceComplexity: "O(V)", advantages: ["Low memory", "Good for deep solutions"], disadvantages: ["Not optimal", "May loop in infinite graphs"], applications: ["Topological sort", "Maze solving", "Cycle detection"] },
  astar: { definition: "A* combines actual cost g(n) with heuristic h(n) to find optimal paths. f(n) = g(n) + h(n). Optimal when h is admissible.", timeComplexity: "O(b^d)", spaceComplexity: "O(b^d)", advantages: ["Optimal & complete", "Uses heuristic for efficiency"], disadvantages: ["Memory intensive", "Heuristic design needed"], applications: ["Pathfinding in games", "Robot navigation", "GPS routing"] },
};

export default function AISearch() {
  const [algo, setAlgo] = useState("bfs");
  const [nodeCount, setNodeCount] = useState(6);
  const [edgesStr, setEdgesStr] = useState("0-1,0-2,1-3,1-4,2-5,3-5");
  const [start, setStart] = useState(0);
  const [goal, setGoal] = useState(5);
  const [heuristicStr, setHeuristicStr] = useState("5,4,3,2,1,0");
  const [costStr, setCostStr] = useState("0-1:2,0-2:4,1-3:1,1-4:5,2-5:3,3-5:2");
  const [steps, setSteps] = useState<(SearchStep | AStarStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    if (algo === "astar") {
      const edges = costStr.split(",").map(s => { const [fr, cst] = s.split(":"); const [a, b] = fr.split("-"); return { from: +a, to: +b, cost: +cst }; });
      const h = heuristicStr.split(",").map(Number);
      setSteps(aStarSteps(nodeCount, edges, h, start, goal));
    } else {
      const edges: [number, number][] = edgesStr.split(",").map(s => { const [a, b] = s.split("-"); return [+a, +b]; });
      setSteps(algo === "bfs" ? bfsSteps(nodeCount, edges, start, goal) : dfsSteps(nodeCount, edges, start, goal));
    }
    setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">AI <span className="text-gradient">Search</span> Algorithms</h1>
      <TheoryPanel title={algo === "astar" ? "A* Search" : algo.toUpperCase()} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="bfs">BFS</TabsTrigger><TabsTrigger value="dfs">DFS</TabsTrigger><TabsTrigger value="astar">A*</TabsTrigger></TabsList></Tabs>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div><Label>Nodes</Label><Input type="number" value={nodeCount} onChange={e => setNodeCount(+e.target.value)} /></div>
            <div><Label>Start</Label><Input type="number" value={start} onChange={e => setStart(+e.target.value)} /></div>
            <div><Label>Goal</Label><Input type="number" value={goal} onChange={e => setGoal(+e.target.value)} /></div>
          </div>
          {algo === "astar" ? (
            <div className="space-y-3">
              <div><Label>Edges (from-to:cost)</Label><Input value={costStr} onChange={e => setCostStr(e.target.value)} className="font-mono text-xs" /></div>
              <div><Label>Heuristic h(n) per node</Label><Input value={heuristicStr} onChange={e => setHeuristicStr(e.target.value)} className="font-mono text-xs" /></div>
            </div>
          ) : (
            <div><Label>Edges (from-to)</Label><Input value={edgesStr} onChange={e => setEdgesStr(e.target.value)} className="font-mono text-xs" /></div>
          )}
          <Button onClick={run}>Run</Button>
        </CardContent>
      </Card>
      {steps.length > 0 && current && (
        <>
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-3 mb-4">
                {Array.from({ length: nodeCount }, (_, i) => {
                  const visited = "visited" in current ? current.visited.includes(i) : ("closedSet" in current ? current.closedSet.includes(i) : false);
                  const inFrontier = "frontier" in current ? current.frontier.includes(i) : ("openSet" in current ? current.openSet.some((o: any) => o.node === i) : false);
                  const isCurrent = current.current === i;
                  return (
                    <div key={i} className={`w-12 h-12 rounded-full flex items-center justify-center font-mono font-bold border-2 transition-all ${isCurrent ? "bg-primary text-primary-foreground border-primary scale-110" : visited ? "bg-accent border-accent-foreground/30" : inFrontier ? "border-primary/50 bg-primary/10" : "border-muted-foreground/20"}`}>
                      {i}
                    </div>
                  );
                })}
              </div>
              {"openSet" in current && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs font-mono">
                    <thead><tr className="border-b"><th className="p-1 text-left">Node</th><th className="p-1">g(n)</th><th className="p-1">h(n)</th><th className="p-1">f(n)</th></tr></thead>
                    <tbody>
                      {current.openSet.map((o: any) => (
                        <tr key={o.node} className="border-b"><td className="p-1">{o.node}</td><td className="p-1 text-center">{o.g}</td><td className="p-1 text-center">{o.h}</td><td className="p-1 text-center font-bold text-primary">{o.f}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
