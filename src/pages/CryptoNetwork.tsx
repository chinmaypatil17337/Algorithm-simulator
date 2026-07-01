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
import { firewallSteps, FirewallStep, FirewallRule, idsSteps, IDSStep } from "@/lib/crypto-algorithms";

const theories: Record<string, TheoryData> = {
  firewall: { definition: "A firewall filters network packets based on rules matching source/destination IP, port, and protocol. Rules are evaluated top-down; first match wins.", timeComplexity: "O(r×p)", spaceComplexity: "O(r)", advantages: ["Network perimeter security", "Traffic control", "Logging"], disadvantages: ["Cannot detect encrypted threats", "Rule management complexity"], applications: ["Network security", "DMZ configuration", "Access control"] },
  ids: { definition: "Intrusion Detection Systems scan network payloads for known malicious patterns (signatures). String matching algorithms compare payload bytes against a rule database.", timeComplexity: "O(n×m)", spaceComplexity: "O(m)", advantages: ["Detects known attacks", "Real-time monitoring"], disadvantages: ["Cannot detect zero-day", "False positives"], applications: ["Network monitoring", "SNORT/Suricata", "Security operations"] },
};

const defaultRules: FirewallRule[] = [
  { id: 1, srcIP: "192.168.1.10", destIP: "*", port: 80, action: "ALLOW" },
  { id: 2, srcIP: "*", destIP: "10.0.0.5", port: 22, action: "DENY" },
  { id: 3, srcIP: "192.168.1.0", destIP: "*", port: 443, action: "ALLOW" },
];
const defaultPackets = [
  { srcIP: "192.168.1.10", destIP: "8.8.8.8", port: 80 },
  { srcIP: "10.10.10.1", destIP: "10.0.0.5", port: 22 },
  { srcIP: "192.168.1.5", destIP: "1.1.1.1", port: 8080 },
];

export default function CryptoNetwork() {
  const [algo, setAlgo] = useState("firewall");
  const [steps, setSteps] = useState<(FirewallStep | IDSStep)[]>([]);
  const [step, setStep] = useState(0);
  const [payloads, setPayloads] = useState("GET /admin HTTP/1.1\nDROP TABLE users;\nnormal traffic here");
  const [patterns, setPatterns] = useState("DROP TABLE\n/admin");

  const run = () => {
    if (algo === "firewall") {
      setSteps(firewallSteps(defaultRules, defaultPackets));
    } else {
      const p = payloads.split("\n").filter(Boolean);
      const pat = patterns.split("\n").filter(Boolean);
      setSteps(idsSteps(p, pat));
    }
    setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Network <span className="text-gradient">Security</span></h1>
      <TheoryPanel title={algo === "firewall" ? "Firewall" : "IDS"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="firewall">Firewall</TabsTrigger><TabsTrigger value="ids">IDS Pattern Match</TabsTrigger></TabsList></Tabs>
          {algo === "firewall" ? (
            <div className="text-sm text-muted-foreground">Using default rules and packets (shown below)</div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Payloads (one per line)</Label><textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" value={payloads} onChange={e => setPayloads(e.target.value)} /></div>
              <div><Label>Patterns (one per line)</Label><textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono" value={patterns} onChange={e => setPatterns(e.target.value)} /></div>
            </div>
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
              {algo === "firewall" && "packet" in current && (
                <div className="space-y-3">
                  <div className="flex gap-2 flex-wrap">
                    <span className="px-2 py-1 rounded bg-muted text-xs font-mono">Src: {current.packet.srcIP}</span>
                    <span className="px-2 py-1 rounded bg-muted text-xs font-mono">Dest: {current.packet.destIP}</span>
                    <span className="px-2 py-1 rounded bg-muted text-xs font-mono">Port: {current.packet.port}</span>
                    <span className={`px-2 py-1 rounded text-xs font-bold ${current.action.includes("ALLOW") ? "bg-green-100 text-green-800" : current.action.includes("DENY") ? "bg-red-100 text-red-800" : "bg-muted"}`}>{current.action}</span>
                  </div>
                  <Table>
                    <TableHeader><TableRow><TableHead>Rule</TableHead><TableHead>Src</TableHead><TableHead>Dest</TableHead><TableHead>Port</TableHead><TableHead>Action</TableHead></TableRow></TableHeader>
                    <TableBody>
                      {defaultRules.map((r, i) => (
                        <TableRow key={i} className={i === current.ruleIndex ? "bg-primary/10" : ""}><TableCell>{r.id}</TableCell><TableCell className="font-mono text-xs">{r.srcIP}</TableCell><TableCell className="font-mono text-xs">{r.destIP}</TableCell><TableCell>{r.port}</TableCell><TableCell>{r.action}</TableCell></TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
              {algo === "ids" && "payload" in current && (
                <div className="space-y-2">
                  <div className="p-3 bg-muted rounded font-mono text-sm">
                    {current.payload.split("").map((c: string, i: number) => (
                      <span key={i} className={i >= current.position && i < current.position + current.pattern.length && current.position >= 0 ? (current.found ? "bg-destructive text-destructive-foreground" : "bg-primary/20") : ""}>{c}</span>
                    ))}
                  </div>
                  <p className="text-sm">Pattern: <span className="font-mono font-bold">"{current.pattern}"</span> {current.found && <span className="text-destructive font-bold">⚠️ ALERT</span>}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
