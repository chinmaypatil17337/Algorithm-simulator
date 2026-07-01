import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { neuralForwardSteps, NeuralStep, qLearningSteps, QLearningStep } from "@/lib/ai-algorithms";

const theories: Record<string, TheoryData> = {
  nn: { definition: "A neural network forward pass computes output by propagating inputs through weighted connections and activation functions (sigmoid, ReLU) layer by layer.", timeComplexity: "O(n²) per layer", spaceComplexity: "O(n)", advantages: ["Universal approximator", "Learns complex patterns", "Parallel computation"], disadvantages: ["Black box", "Needs lots of data", "Vanishing gradients"], applications: ["Image recognition", "NLP", "Game playing", "Medical diagnosis"] },
  ql: { definition: "Q-Learning is a model-free reinforcement learning algorithm that learns optimal action-value function Q(s,a) through exploration. Update: Q(s,a) ← Q(s,a) + α[r + γ·max Q(s',a') - Q(s,a)]", timeComplexity: "O(|S|×|A|×episodes)", spaceComplexity: "O(|S|×|A|)", advantages: ["Model-free", "Converges to optimal", "Off-policy learning"], disadvantages: ["Slow convergence", "Discrete states only", "Exploration-exploitation"], applications: ["Robot navigation", "Game AI", "Resource management", "Traffic control"] },
};

export default function AINeural() {
  const [algo, setAlgo] = useState("nn");
  const [inputStr, setInputStr] = useState("1,0.5");
  const [steps, setSteps] = useState<(NeuralStep | QLearningStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    if (algo === "nn") {
      const inputs = inputStr.split(",").map(Number);
      const hiddenW = [[0.15, 0.2, 0.35], [0.25, 0.3, 0.35]]; // 2 hidden neurons, 2 inputs + bias
      const outputW = [[0.4, 0.45, 0.6]]; // 1 output, 2 hidden inputs + bias
      setSteps(neuralForwardSteps(inputs, hiddenW, outputW));
    } else {
      const transitions = [
        { state: 0, action: 0, nextState: 1, reward: 0 },
        { state: 0, action: 1, nextState: 2, reward: 0 },
        { state: 1, action: 0, nextState: 3, reward: 1 },
        { state: 1, action: 1, nextState: 0, reward: 0 },
        { state: 2, action: 0, nextState: 3, reward: 1 },
        { state: 2, action: 1, nextState: 0, reward: -1 },
      ];
      setSteps(qLearningSteps(4, 2, transitions, 0.5, 0.9, 3));
    }
    setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Neural Networks & <span className="text-gradient">Q-Learning</span></h1>
      <TheoryPanel title={algo === "nn" ? "Neural Network Forward Pass" : "Q-Learning"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="nn">Neural Network</TabsTrigger><TabsTrigger value="ql">Q-Learning</TabsTrigger></TabsList></Tabs>
          {algo === "nn" && <div><Label>Inputs (comma-separated)</Label><Input value={inputStr} onChange={e => setInputStr(e.target.value)} className="font-mono" /></div>}
          {algo === "ql" && <p className="text-sm text-muted-foreground">4 states, 2 actions, predefined transitions. α=0.5, γ=0.9</p>}
          <Button onClick={run}>Run</Button>
        </CardContent>
      </Card>
      {steps.length > 0 && current && (
        <>
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />
          <Card>
            <CardContent className="pt-6">
              {algo === "nn" && "layer" in current && (
                <div className="space-y-3">
                  <div className="flex gap-3 flex-wrap">
                    <div className="p-3 bg-muted/50 rounded"><span className="text-xs text-muted-foreground">Layer</span><p className="font-mono font-bold">{current.layer === 1 ? "Hidden" : "Output"}</p></div>
                    <div className="p-3 bg-muted/50 rounded"><span className="text-xs text-muted-foreground">Neuron</span><p className="font-mono font-bold">{current.neuron + 1}</p></div>
                    <div className="p-3 bg-muted/50 rounded"><span className="text-xs text-muted-foreground">Weighted Sum</span><p className="font-mono font-bold">{current.sum}</p></div>
                    <div className="p-3 bg-primary/10 rounded border border-primary"><span className="text-xs text-muted-foreground">σ(sum)</span><p className="font-mono font-bold text-primary">{current.activation}</p></div>
                  </div>
                  <div className="flex gap-2 items-center flex-wrap">
                    <span className="text-sm text-muted-foreground">Weights:</span>
                    {current.weights.map((w: number, i: number) => (
                      <span key={i} className="px-2 py-1 rounded bg-muted font-mono text-xs">{i < current.inputs.length ? `w${i}=${w}` : `bias=${w}`}</span>
                    ))}
                  </div>
                </div>
              )}
              {algo === "ql" && "qTable" in current && (
                <div className="space-y-3">
                  <div className="flex gap-3">
                    <span className="px-2 py-1 bg-muted rounded text-xs font-mono">Ep: {current.episode}</span>
                    <span className="px-2 py-1 bg-muted rounded text-xs font-mono">S{current.state}→A{current.action}→S{current.nextState}</span>
                    <span className="px-2 py-1 bg-muted rounded text-xs font-mono">R={current.reward}</span>
                  </div>
                  <Table>
                    <TableHeader>
                      <TableRow><TableHead>State</TableHead>{Array.from({ length: current.qTable[0].length }, (_, i) => <TableHead key={i}>A{i}</TableHead>)}</TableRow>
                    </TableHeader>
                    <TableBody>
                      {current.qTable.map((row: number[], s: number) => (
                        <TableRow key={s} className={s === current.state ? "bg-primary/10" : ""}>
                          <TableCell className="font-mono font-bold">S{s}</TableCell>
                          {row.map((q: number, a: number) => (
                            <TableCell key={a} className={`font-mono ${s === current.state && a === current.action ? "font-bold text-primary" : ""}`}>{q.toFixed(3)}</TableCell>
                          ))}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
