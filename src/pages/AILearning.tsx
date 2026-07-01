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
import { knnSteps, KNNStep, naiveBayesSteps, NaiveBayesStep } from "@/lib/ai-algorithms";

const theories: Record<string, TheoryData> = {
  knn: { definition: "K-Nearest Neighbors classifies by finding the K closest training points using a distance metric and taking majority vote.", timeComplexity: "O(n×d)", spaceComplexity: "O(n×d)", advantages: ["No training phase", "Simple to implement", "Non-parametric"], disadvantages: ["Slow prediction", "Sensitive to K and scale", "Curse of dimensionality"], applications: ["Recommendation systems", "Image recognition", "Anomaly detection"] },
  nb: { definition: "Naive Bayes applies Bayes' theorem with the 'naive' assumption of feature independence to compute posterior probabilities for classification.", timeComplexity: "O(n×d)", spaceComplexity: "O(c×d)", advantages: ["Fast training", "Works well with small data", "Handles high dimensions"], disadvantages: ["Independence assumption rarely holds", "Zero probability issue"], applications: ["Spam filtering", "Sentiment analysis", "Document classification"] },
};

const defaultTraining = [
  { point: [1, 2], label: "A" }, { point: [2, 3], label: "A" }, { point: [3, 1], label: "A" },
  { point: [6, 5], label: "B" }, { point: [7, 7], label: "B" }, { point: [8, 6], label: "B" },
];
const defaultNBData = [
  { features: ["Sunny", "Hot", "High"], label: "No" },
  { features: ["Sunny", "Hot", "Normal"], label: "No" },
  { features: ["Overcast", "Hot", "High"], label: "Yes" },
  { features: ["Rain", "Mild", "High"], label: "Yes" },
  { features: ["Rain", "Cool", "Normal"], label: "Yes" },
  { features: ["Overcast", "Cool", "Normal"], label: "Yes" },
  { features: ["Sunny", "Mild", "Normal"], label: "Yes" },
  { features: ["Rain", "Mild", "Normal"], label: "No" },
];

export default function AILearning() {
  const [algo, setAlgo] = useState("knn");
  const [k, setK] = useState(3);
  const [testPoint, setTestPoint] = useState("4,4");
  const [nbTest, setNbTest] = useState("Sunny,Mild,High");
  const [steps, setSteps] = useState<(KNNStep | NaiveBayesStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    if (algo === "knn") {
      const tp = testPoint.split(",").map(Number);
      setSteps(knnSteps(defaultTraining, tp, k));
    } else {
      const tf = nbTest.split(",");
      setSteps(naiveBayesSteps(defaultNBData, tf));
    }
    setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">ML <span className="text-gradient">Classification</span></h1>
      <TheoryPanel title={algo === "knn" ? "K-Nearest Neighbors" : "Naive Bayes"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="knn">K-NN</TabsTrigger><TabsTrigger value="nb">Naive Bayes</TabsTrigger></TabsList></Tabs>
          {algo === "knn" ? (
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Test Point (x,y)</Label><Input value={testPoint} onChange={e => setTestPoint(e.target.value)} className="font-mono" /></div>
              <div><Label>K</Label><Input type="number" value={k} onChange={e => setK(+e.target.value)} /></div>
            </div>
          ) : (
            <div><Label>Test Features (comma-separated)</Label><Input value={nbTest} onChange={e => setNbTest(e.target.value)} className="font-mono" /></div>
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
              {algo === "knn" && "distances" in current && current.distances.length > 0 && (
                <Table>
                  <TableHeader><TableRow><TableHead>Point</TableHead><TableHead>Label</TableHead><TableHead>Distance</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {current.distances.slice(0, 8).map((d: any, i: number) => (
                      <TableRow key={i} className={i < current.k && current.prediction ? "bg-primary/10" : ""}>
                        <TableCell className="font-mono">({d.point.join(",")})</TableCell>
                        <TableCell><span className={`px-2 py-0.5 rounded text-xs font-bold ${d.label === "A" ? "bg-blue-100 text-blue-800" : "bg-orange-100 text-orange-800"}`}>{d.label}</span></TableCell>
                        <TableCell className="font-mono">{d.distance}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {algo === "knn" && current.prediction && (
                <div className="mt-3 p-3 bg-primary/10 rounded text-center font-bold text-primary">Prediction: {current.prediction}</div>
              )}
              {algo === "nb" && "classPriors" in current && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {Object.entries(current.classPriors).map(([c, p]) => (
                      <div key={c} className="p-3 bg-muted/50 rounded"><span className="text-xs text-muted-foreground">P({c})</span><p className="font-mono font-bold">{(p as number).toFixed(3)}</p></div>
                    ))}
                  </div>
                  {Object.keys(current.posteriors).length > 0 && (
                    <div className="grid grid-cols-2 gap-3">
                      {Object.entries(current.posteriors).map(([c, p]) => (
                        <div key={c} className={`p-3 rounded ${c === current.prediction ? "bg-primary/10 border border-primary" : "bg-muted/50"}`}><span className="text-xs text-muted-foreground">P({c}|X)</span><p className="font-mono font-bold">{(p as number).toFixed(6)}</p></div>
                      ))}
                    </div>
                  )}
                  {current.prediction && <div className="p-3 bg-primary/10 rounded text-center font-bold text-primary">Prediction: {current.prediction}</div>}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
