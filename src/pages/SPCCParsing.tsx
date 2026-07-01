import { useState, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import {
  parseGrammar, computeFirstFollowSteps, buildLL1Table, shiftReduceSteps,
  GRAMMAR_EXAMPLE, SR_GRAMMAR_EXAMPLE,
  FirstFollowStep, ShiftReduceStep, LL1TableEntry,
} from "@/lib/spcc-parsing";
import { motion } from "framer-motion";

const theories: Record<string, TheoryData> = {
  firstfollow: {
    definition: "FIRST(α) is the set of terminals that begin strings derived from α. FOLLOW(A) is the set of terminals that can appear immediately to the right of A.",
    timeComplexity: "O(n²)", spaceComplexity: "O(n)",
    advantages: ["Foundation for LL(1) parsing", "Detects ambiguity"],
    disadvantages: ["Iterative fixed-point computation", "Sensitive to left recursion"],
    applications: ["Parser construction", "Compiler design", "Syntax analysis"],
  },
  ll1: {
    definition: "LL(1) parser uses a predictive parsing table built from FIRST and FOLLOW sets to parse input left-to-right with 1 lookahead.",
    timeComplexity: "O(n)", spaceComplexity: "O(|V|·|T|)",
    advantages: ["Linear time parsing", "No backtracking", "Easy to implement"],
    disadvantages: ["Cannot handle left-recursive or ambiguous grammars"],
    applications: ["Recursive descent parsers", "Compiler front-ends"],
  },
  shiftreduce: {
    definition: "Shift-Reduce parsing is a bottom-up technique that shifts input symbols onto a stack and reduces them using grammar productions.",
    timeComplexity: "O(n)", spaceComplexity: "O(n)",
    advantages: ["Handles larger class of grammars than LL(1)", "Bottom-up approach"],
    disadvantages: ["Shift-reduce and reduce-reduce conflicts possible"],
    applications: ["LR parsers", "YACC/Bison", "Compiler construction"],
  },
};

export default function SPCCParsing() {
  const [tab, setTab] = useState("firstfollow");
  const [grammarInput, setGrammarInput] = useState(GRAMMAR_EXAMPLE);
  const [srGrammar, setSrGrammar] = useState(SR_GRAMMAR_EXAMPLE);
  const [srInput, setSrInput] = useState("id + id * id");
  const [ffSteps, setFFSteps] = useState<FirstFollowStep[]>([]);
  const [ll1Table, setLL1Table] = useState<LL1TableEntry[]>([]);
  const [srSteps, setSRSteps] = useState<ShiftReduceStep[]>([]);
  const [step, setStep] = useState(0);

  const runFF = () => {
    const g = parseGrammar(grammarInput);
    const steps = computeFirstFollowSteps(g);
    setFFSteps(steps);
    setLL1Table(buildLL1Table(g, steps));
    setStep(0);
  };

  const runSR = () => {
    const g = parseGrammar(srGrammar);
    const steps = shiftReduceSteps(g, srInput);
    setSRSteps(steps);
    setStep(0);
  };

  const getSteps = () => {
    if (tab === "firstfollow" || tab === "ll1") return ffSteps;
    return srSteps;
  };
  const currentSteps = getSteps();

  const handleStepChange = useCallback((s: number) => {
    const max = tab === "shiftreduce" ? srSteps.length : ffSteps.length;
    setStep(Math.max(0, Math.min(s, max - 1)));
  }, [ffSteps.length, srSteps.length, tab]);

  const grammar = parseGrammar(grammarInput);
  const srGrammarParsed = parseGrammar(srGrammar);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Parsing <span className="text-gradient">Algorithms</span></h1>
        <p className="text-muted-foreground text-sm">FIRST/FOLLOW, LL(1) Table & Shift-Reduce Parser</p>
      </div>

      <Tabs value={tab} onValueChange={(v) => { setTab(v); setStep(0); }}>
        <TabsList>
          <TabsTrigger value="firstfollow">FIRST & FOLLOW</TabsTrigger>
          <TabsTrigger value="ll1">LL(1) Table</TabsTrigger>
          <TabsTrigger value="shiftreduce">Shift-Reduce</TabsTrigger>
        </TabsList>

        <TheoryPanel title={tab === "firstfollow" ? "FIRST & FOLLOW" : tab === "ll1" ? "LL(1) Parsing" : "Shift-Reduce"} theory={theories[tab]} />

        <TabsContent value="firstfollow" className="space-y-4 mt-0">
          <div className="algo-card space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Grammar (one production per line, use | for alternatives, ε for epsilon)</label>
            <Textarea value={grammarInput} onChange={(e) => setGrammarInput(e.target.value)} rows={6} className="font-mono text-xs" />
            <div className="flex gap-2">
              <Button onClick={runFF}>Compute</Button>
              <Button variant="outline" onClick={() => setGrammarInput(GRAMMAR_EXAMPLE)}>Load Example</Button>
            </div>
          </div>

          {ffSteps.length > 0 && (
            <>
              <SimulationControls currentStep={step} totalSteps={ffSteps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
              <StepExplanation step={step} explanation={ffSteps[step].explanation} detail={ffSteps[step].detail} />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="algo-card">
                  <h3 className="text-sm font-semibold mb-2">FIRST Sets</h3>
                  <Table><TableHeader><TableRow><TableHead>Non-Terminal</TableHead><TableHead>FIRST</TableHead></TableRow></TableHeader>
                    <TableBody>{grammar.nonTerminals.map((nt) => (
                      <TableRow key={nt}><TableCell className="font-mono">{nt}</TableCell>
                        <TableCell className="font-mono text-primary">{"{"}{[...(ffSteps[step].firstSets[nt] || [])].join(", ")}{"}"}</TableCell></TableRow>
                    ))}</TableBody></Table>
                </div>
                <div className="algo-card">
                  <h3 className="text-sm font-semibold mb-2">FOLLOW Sets</h3>
                  <Table><TableHeader><TableRow><TableHead>Non-Terminal</TableHead><TableHead>FOLLOW</TableHead></TableRow></TableHeader>
                    <TableBody>{grammar.nonTerminals.map((nt) => (
                      <TableRow key={nt}><TableCell className="font-mono">{nt}</TableCell>
                        <TableCell className="font-mono text-primary">{"{"}{[...(ffSteps[step].followSets[nt] || [])].join(", ")}{"}"}</TableCell></TableRow>
                    ))}</TableBody></Table>
                </div>
              </div>
            </>
          )}
        </TabsContent>

        <TabsContent value="ll1" className="space-y-4 mt-0">
          <div className="algo-card space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Grammar</label>
            <Textarea value={grammarInput} onChange={(e) => setGrammarInput(e.target.value)} rows={6} className="font-mono text-xs" />
            <Button onClick={runFF}>Build LL(1) Table</Button>
          </div>

          {ll1Table.length > 0 && (
            <div className="algo-card">
              <h3 className="text-sm font-semibold mb-2">LL(1) Parsing Table</h3>
              <div className="overflow-auto">
                <Table>
                  <TableHeader><TableRow>
                    <TableHead>NT \ T</TableHead>
                    {[...grammar.terminals, "$"].map((t) => <TableHead key={t} className="font-mono">{t}</TableHead>)}
                  </TableRow></TableHeader>
                  <TableBody>{grammar.nonTerminals.map((nt) => (
                    <TableRow key={nt}>
                      <TableCell className="font-mono font-bold">{nt}</TableCell>
                      {[...grammar.terminals, "$"].map((t) => {
                        const entry = ll1Table.find((e) => e.nonTerminal === nt && e.terminal === t);
                        return <TableCell key={t} className={`font-mono text-xs ${entry ? "bg-primary/10 text-primary" : ""}`}>{entry?.production || ""}</TableCell>;
                      })}
                    </TableRow>
                  ))}</TableBody>
                </Table>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="shiftreduce" className="space-y-4 mt-0">
          <div className="algo-card space-y-3">
            <label className="text-xs font-semibold text-muted-foreground uppercase">Grammar</label>
            <Textarea value={srGrammar} onChange={(e) => setSrGrammar(e.target.value)} rows={6} className="font-mono text-xs" />
            <label className="text-xs font-semibold text-muted-foreground uppercase">Input String (space-separated tokens)</label>
            <Input value={srInput} onChange={(e) => setSrInput(e.target.value)} className="font-mono" />
            <div className="flex gap-2">
              <Button onClick={runSR}>Parse</Button>
              <Button variant="outline" onClick={() => { setSrGrammar(SR_GRAMMAR_EXAMPLE); setSrInput("id + id * id"); }}>Load Example</Button>
            </div>
          </div>

          {srSteps.length > 0 && (
            <>
              <SimulationControls currentStep={step} totalSteps={srSteps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
              <StepExplanation step={step} explanation={srSteps[step].explanation} detail={srSteps[step].detail} />

              <div className="algo-card">
                <h3 className="text-sm font-semibold mb-2">Parsing Steps</h3>
                <Table><TableHeader><TableRow><TableHead>#</TableHead><TableHead>Stack</TableHead><TableHead>Input</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                  <TableBody>{srSteps.map((s, i) => (
                    <TableRow key={i} className={i === step ? "bg-primary/10 font-bold" : ""}>
                      <TableCell>{i + 1}</TableCell>
                      <TableCell className="font-mono text-xs">{s.stack.join(" ")}</TableCell>
                      <TableCell className="font-mono text-xs">{s.input.join(" ")}</TableCell>
                      <TableCell className="text-xs">{s.action}</TableCell>
                    </TableRow>
                  ))}</TableBody></Table>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
