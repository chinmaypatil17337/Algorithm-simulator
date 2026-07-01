import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { assemblerPass1Steps, assemblerPass2Steps, ASSEMBLER_EXAMPLE, AssemblerPass1Step, AssemblerPass2Step } from "@/lib/spcc-assembler";
import { motion } from "framer-motion";

const theories: Record<string, TheoryData> = {
  pass1: {
    definition: "Pass 1 of a two-pass assembler scans the source code to build the Symbol Table, Literal Table, and Pool Table while generating intermediate code.",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    advantages: ["Resolves forward references", "Builds complete symbol table", "Generates intermediate representation"],
    disadvantages: ["Requires two passes over source", "More memory for tables"],
    applications: ["System programming", "Assembler design", "Compiler front-end"],
  },
  pass2: {
    definition: "Pass 2 uses the Symbol Table and Literal Table from Pass 1 to translate intermediate code into final machine code.",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    advantages: ["Produces final machine code", "All references resolved from Pass 1"],
    disadvantages: ["Depends on correct Pass 1 output"],
    applications: ["Machine code generation", "Object file creation"],
  },
};

export default function SPCCAssembler() {
  const [tab, setTab] = useState("pass1");
  const [source, setSource] = useState(ASSEMBLER_EXAMPLE);
  const [p1Steps, setP1Steps] = useState<AssemblerPass1Step[]>([]);
  const [p2Steps, setP2Steps] = useState<AssemblerPass2Step[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s1 = assemblerPass1Steps(source);
    setP1Steps(s1);
    const s2 = assemblerPass2Steps(s1);
    setP2Steps(s2);
    setStep(0);
  };

  const currentSteps = tab === "pass1" ? p1Steps : p2Steps;
  const handleStepChange = useCallback((s: number) => {
    setStep(Math.max(0, Math.min(s, (tab === "pass1" ? p1Steps.length : p2Steps.length) - 1)));
  }, [p1Steps.length, p2Steps.length, tab]);

  const reset = () => { setStep(0); };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Assembler <span className="text-gradient">Pass 1 & Pass 2</span></h1>
        <p className="text-muted-foreground text-sm">Two-pass assembler simulation with Symbol Table, Literal Table & IC generation</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setStep(0); }}>
        <TabsList><TabsTrigger value="pass1">Pass 1</TabsTrigger><TabsTrigger value="pass2">Pass 2</TabsTrigger></TabsList>

        <TheoryPanel title={tab === "pass1" ? "Pass 1 Assembler" : "Pass 2 Assembler"} theory={theories[tab]} />

        <div className="algo-card space-y-3">
          <label className="text-xs font-semibold text-muted-foreground uppercase">Assembly Source Code</label>
          <Textarea value={source} onChange={(e) => setSource(e.target.value)} rows={8} className="font-mono text-xs" />
          <div className="flex gap-2">
            <Button onClick={run}>Assemble</Button>
            <Button variant="outline" onClick={() => setSource(ASSEMBLER_EXAMPLE)}>Load Example</Button>
          </div>
        </div>

        {currentSteps.length > 0 && (
          <>
            <SimulationControls currentStep={step} totalSteps={currentSteps.length} onStepChange={handleStepChange} onReset={reset} />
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
                      <h3 className="text-sm font-semibold mb-2">Symbol Table</h3>
                      <Table><TableHeader><TableRow><TableHead>Index</TableHead><TableHead>Symbol</TableHead><TableHead>Address</TableHead></TableRow></TableHeader>
                        <TableBody>{p1Steps[step].symbolTable.map((s, i) => (
                          <TableRow key={i}><TableCell>{i}</TableCell><TableCell className="font-mono">{s.symbol}</TableCell><TableCell>{s.address === -1 ? "—" : s.address}</TableCell></TableRow>
                        ))}</TableBody></Table>
                    </div>
                    <div className="algo-card">
                      <h3 className="text-sm font-semibold mb-2">Literal Table</h3>
                      <Table><TableHeader><TableRow><TableHead>Index</TableHead><TableHead>Literal</TableHead><TableHead>Address</TableHead></TableRow></TableHeader>
                        <TableBody>{p1Steps[step].literalTable.map((l, i) => (
                          <TableRow key={i}><TableCell>{i}</TableCell><TableCell className="font-mono">{l.literal}</TableCell><TableCell>{l.address ?? "—"}</TableCell></TableRow>
                        ))}</TableBody></Table>
                    </div>
                  </div>

                  <div className="algo-card">
                    <h3 className="text-sm font-semibold mb-2">Intermediate Code</h3>
                    <div className="font-mono text-xs space-y-1 max-h-48 overflow-auto">
                      {p1Steps[step].intermediateCode.map((ic, i) => (
                        <div key={i} className={`px-2 py-0.5 rounded ${i === p1Steps[step].intermediateCode.length - 1 ? "bg-primary/10 text-primary font-bold" : ""}`}>
                          {ic.lc >= 0 ? `[${ic.lc}] ` : ""}{ic.code}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </TabsContent>

            <TabsContent value="pass2" className="space-y-4 mt-0">
              {p2Steps.length > 0 && (
                <div className="algo-card">
                  <h3 className="text-sm font-semibold mb-2">Machine Code Generation</h3>
                  <Table><TableHeader><TableRow><TableHead>Intermediate Code</TableHead><TableHead>Machine Code</TableHead></TableRow></TableHeader>
                    <TableBody>{p2Steps.map((s, i) => (
                      <TableRow key={i} className={i === step ? "bg-primary/10 font-bold" : ""}>
                        <TableCell className="font-mono text-xs">{s.intermediate}</TableCell>
                        <TableCell className="font-mono text-xs">{s.machineCode}</TableCell>
                      </TableRow>
                    ))}</TableBody></Table>
                </div>
              )}
            </TabsContent>
          </>
        )}
      </Tabs>
    </div>
  );
}
