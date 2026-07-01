import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { macroPass1Steps, macroPass2Steps, MACRO_EXAMPLE, MacroPass1Step, MacroPass2Step } from "@/lib/spcc-macro";
import { motion } from "framer-motion";

const theories: Record<string, TheoryData> = {
  pass1: {
    definition: "Pass 1 of the Macro Processor identifies macro definitions, builds the Macro Name Table (MNT), Macro Definition Table (MDT), and Argument List Array (ALA).",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    advantages: ["Separates macro definitions from main code", "Builds reusable macro tables"],
    disadvantages: ["Two-pass overhead", "Memory for MDT/MNT"],
    applications: ["Macro assemblers", "Preprocessors", "Code generation tools"],
  },
  pass2: {
    definition: "Pass 2 scans the source for macro calls, looks up MNT, expands from MDT, and substitutes actual parameters using ALA.",
    timeComplexity: "O(n·m)", spaceComplexity: "O(n)",
    advantages: ["Produces expanded source code", "Handles nested parameter substitution"],
    disadvantages: ["Code size increases after expansion"],
    applications: ["Macro expansion", "Source-to-source transformation"],
  },
};

export default function SPCCMacro() {
  const [tab, setTab] = useState("pass1");
  const [source, setSource] = useState(MACRO_EXAMPLE);
  const [p1Steps, setP1Steps] = useState<MacroPass1Step[]>([]);
  const [p2Steps, setP2Steps] = useState<MacroPass2Step[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s1 = macroPass1Steps(source);
    setP1Steps(s1);
    const s2 = macroPass2Steps(source, s1);
    setP2Steps(s2);
    setStep(0);
  };

  const currentSteps = tab === "pass1" ? p1Steps : p2Steps;
  const handleStepChange = useCallback((s: number) => {
    setStep(Math.max(0, Math.min(s, (tab === "pass1" ? p1Steps.length : p2Steps.length) - 1)));
  }, [p1Steps.length, p2Steps.length, tab]);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Macro Processor <span className="text-gradient">Pass 1 & Pass 2</span></h1>
        <p className="text-muted-foreground text-sm">Macro definition and expansion with MNT, MDT & ALA tables</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setStep(0); }}>
        <TabsList><TabsTrigger value="pass1">Pass 1</TabsTrigger><TabsTrigger value="pass2">Pass 2</TabsTrigger></TabsList>

        <TheoryPanel title={tab === "pass1" ? "Macro Pass 1" : "Macro Pass 2"} theory={theories[tab]} />

        <div className="algo-card space-y-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Source Code with Macros</label>
          <Textarea value={source} onChange={(e) => setSource(e.target.value)} rows={10} className="font-mono text-xs" />
          <div className="flex gap-2">
            <Button onClick={run}>Process</Button>
            <Button variant="outline" onClick={() => setSource(MACRO_EXAMPLE)}>Load Example</Button>
          </div>
        </div>

        {currentSteps.length > 0 && (
          <>
            <SimulationControls currentStep={step} totalSteps={currentSteps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
            <StepExplanation step={step} explanation={currentSteps[step].explanation} detail={currentSteps[step].detail} />

            <TabsContent value="pass1" className="space-y-4 mt-0">
              {p1Steps.length > 0 && (
                <>
                  <motion.div key={`line-${step}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="algo-card">
                    <p className="text-xs text-muted-foreground mb-1">Current Line</p>
                    <p className="font-mono text-sm font-bold text-primary">{p1Steps[step].line}</p>
                    <p className="text-xs mt-1">{p1Steps[step].action}</p>
                  </motion.div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="algo-card">
                      <h3 className="text-sm font-semibold mb-2">Macro Name Table (MNT)</h3>
                      <Table><TableHeader><TableRow><TableHead>#</TableHead><TableHead>Name</TableHead><TableHead>Params</TableHead><TableHead>MDT Index</TableHead></TableRow></TableHeader>
                        <TableBody>{p1Steps[step].mnt.map((m, i) => (
                          <TableRow key={i}><TableCell>{m.index}</TableCell><TableCell className="font-mono">{m.name}</TableCell><TableCell>{m.numParams}</TableCell><TableCell>{m.mdtIndex}</TableCell></TableRow>
                        ))}</TableBody></Table>
                    </div>
                    <div className="algo-card">
                      <h3 className="text-sm font-semibold mb-2">Argument List Array (ALA)</h3>
                      <Table><TableHeader><TableRow><TableHead>#</TableHead><TableHead>Parameter</TableHead></TableRow></TableHeader>
                        <TableBody>{p1Steps[step].ala.map((a, i) => (
                          <TableRow key={i}><TableCell>{a.index}</TableCell><TableCell className="font-mono">{a.param}</TableCell></TableRow>
                        ))}</TableBody></Table>
                    </div>
                  </div>

                  <div className="algo-card">
                    <h3 className="text-sm font-semibold mb-2">Macro Definition Table (MDT)</h3>
                    <div className="font-mono text-xs space-y-1 max-h-48 overflow-auto">
                      {p1Steps[step].mdt.map((m, i) => (
                        <div key={i} className={`px-2 py-0.5 rounded ${i === p1Steps[step].mdt.length - 1 ? "bg-primary/10 text-primary font-bold" : ""}`}>
                          [{m.index}] {m.line}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="pass2" className="space-y-4 mt-0">
              {p2Steps.length > 0 && (
                <>
                  <motion.div key={`p2-${step}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="algo-card">
                    <p className="text-xs text-muted-foreground mb-1">Processing</p>
                    <p className="font-mono text-sm font-bold text-primary">{p2Steps[step].line}</p>
                    <p className="text-xs mt-1">{p2Steps[step].action}</p>
                  </motion.div>

                  <div className="algo-card">
                    <h3 className="text-sm font-semibold mb-2">Expanded Code</h3>
                    <div className="font-mono text-xs space-y-1 max-h-64 overflow-auto">
                      {p2Steps[step].expandedCode.map((line, i) => (
                        <div key={i} className={`px-2 py-0.5 rounded ${i === p2Steps[step].expandedCode.length - 1 ? "bg-primary/10 text-primary font-bold" : ""}`}>
                          {line}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
