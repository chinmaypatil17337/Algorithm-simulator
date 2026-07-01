import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { generateTACSteps, codeOptimizationSteps, TAC_EXAMPLE, OPT_EXAMPLE, TACStep, OptimizationStep } from "@/lib/spcc-codegen";
import { motion } from "framer-motion";

const theories: Record<string, TheoryData> = {
  tac: {
    definition: "Three-Address Code (TAC) is an intermediate representation where each instruction has at most three operands: result = operand1 op operand2.",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    advantages: ["Easy to generate from AST", "Easy to optimize", "Platform independent"],
    disadvantages: ["Requires temporary variables", "Larger code size"],
    applications: ["Compiler intermediate representation", "Code optimization passes", "Target code generation"]
  },
  optimization: {
    definition: "Code optimization improves intermediate code for better performance without changing program semantics.",
    timeComplexity: "Varies", spaceComplexity: "O(n)",
    advantages: ["Faster execution", "Smaller code size", "Better resource usage"],
    disadvantages: ["Compilation time increases", "Complex analysis needed"],
    applications: ["Compiler back-end", "JIT compilation", "Performance tuning"]
  }
};

export default function SPCCCodegen() {
  const [tab, setTab] = useState("tac");
  const [expr, setExpr] = useState(TAC_EXAMPLE);
  const [optInput, setOptInput] = useState(OPT_EXAMPLE.join("\n"));
  const [tacSteps, setTacSteps] = useState<TACStep[]>([]);
  const [optSteps, setOptSteps] = useState<OptimizationStep[]>([]);
  const [step, setStep] = useState(0);

  const runTAC = () => {
    const steps = generateTACSteps(expr);
    setTacSteps(steps);
    setStep(0);
  };

  const runOpt = () => {
    const lines = optInput.split("\n").filter((l) => l.trim());
    const steps = codeOptimizationSteps(lines);
    setOptSteps(steps);
    setStep(0);
  };

  const currentSteps = tab === "tac" ? tacSteps : optSteps;
  const handleStepChange = useCallback((s: number) => {
    const max = tab === "tac" ? tacSteps.length : optSteps.length;
    setStep(Math.max(0, Math.min(s, max - 1)));
  }, [tacSteps.length, optSteps.length, tab]);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Code Generation & <span className="text-gradient">Optimization</span></h1>
        <p className="text-muted-foreground text-sm">Three-Address Code generation and optimization techniques</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => {setTab(v);setStep(0);}}>
        <TabsList>
          <TabsTrigger value="tac">Three Address Code</TabsTrigger>
          <TabsTrigger value="optimization">Code Optimization</TabsTrigger>
        </TabsList>

        <TheoryPanel title={tab === "tac" ? "Three Address Code" : "Code Optimization"} theory={theories[tab]} />

        <TabsContent value="tac" className="space-y-4 mt-0">
          <div className="algo-card space-y-3 bg-primary-foreground">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Expression (e.g., x = a + b * c)</label>
            <Input value={expr} onChange={(e) => setExpr(e.target.value)} className="font-mono" />
            <div className="flex gap-2">
              <Button onClick={runTAC}>Generate TAC</Button>
              <Button variant="outline" onClick={() => setExpr(TAC_EXAMPLE)}>Load Example</Button>
            </div>
          </div>

          {tacSteps.length > 0 &&
          <>
              <SimulationControls currentStep={step} totalSteps={tacSteps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
              <StepExplanation step={step} explanation={tacSteps[step].explanation} detail={tacSteps[step].detail} />

              <div className="algo-card">
                <h3 className="text-sm font-semibold mb-2">Three-Address Code</h3>
                <div className="font-mono text-sm space-y-1">
                  {tacSteps[step].threeAddressCode.map((line, i) =>
                <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className={`px-3 py-1.5 rounded ${i === tacSteps[step].threeAddressCode.length - 1 ? "bg-primary/10 text-primary font-bold" : "bg-muted/50"}`}>
                      {line}
                    </motion.div>
                )}
                </div>
              </div>
            </>
          }
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4 mt-0">
          <div className="algo-card space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Input Code (one statement per line, e.g., t1 = 2 + 3)</label>
            <Textarea value={optInput} onChange={(e) => setOptInput(e.target.value)} rows={6} className="font-mono text-xs" />
            <div className="flex gap-2">
              <Button onClick={runOpt}>Optimize</Button>
              <Button variant="outline" onClick={() => setOptInput(OPT_EXAMPLE.join("\n"))}>Load Example</Button>
            </div>
          </div>

          {optSteps.length > 0 &&
          <>
              <SimulationControls currentStep={step} totalSteps={optSteps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
              <StepExplanation step={step} explanation={optSteps[step].explanation} detail={optSteps[step].detail} />

              <motion.div key={`opt-${step}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="algo-card">
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-primary/10 text-primary">{optSteps[step].technique}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2">Before</h4>
                    <div className="font-mono text-xs space-y-1">
                      {optSteps[step].codeBefore.map((line, i) =>
                    <div key={i} className="px-2 py-1 rounded bg-destructive/10">{line}</div>
                    )}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-muted-foreground mb-2">After</h4>
                    <div className="font-mono text-xs space-y-1">
                      {optSteps[step].codeAfter.map((line, i) =>
                    <div key={i} className="px-2 py-1 rounded bg-primary/10 text-primary">{line}</div>
                    )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          }
        </TabsContent>
      </Tabs>
    </div>);

}