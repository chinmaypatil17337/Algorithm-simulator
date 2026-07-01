import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { simpleHashSteps, HashStep, digitalSignatureSteps, SignatureStep } from "@/lib/crypto-algorithms";

const theories: Record<string, TheoryData> = {
  hash: { definition: "Cryptographic hash functions produce a fixed-size digest from arbitrary input. They are one-way, deterministic, and collision-resistant.", timeComplexity: "O(n)", spaceComplexity: "O(1)", advantages: ["Fast computation", "Fixed output size", "Avalanche effect"], disadvantages: ["MD5/SHA-1 broken", "Cannot reverse"], applications: ["Password storage", "Data integrity", "Digital signatures", "Blockchain"] },
  signature: { definition: "Digital signatures use asymmetric cryptography to provide authentication, integrity, and non-repudiation. The sender signs with private key, receiver verifies with public key.", timeComplexity: "O(n³)", spaceComplexity: "O(n)", advantages: ["Non-repudiation", "Integrity verification", "Authentication"], disadvantages: ["Computationally expensive", "Key management needed"], applications: ["Software distribution", "Legal documents", "Certificates", "Blockchain"] },
};

export default function CryptoHash() {
  const [algo, setAlgo] = useState("hash");
  const [message, setMessage] = useState("Hello");
  const [sigP, setSigP] = useState(61); const [sigQ, setSigQ] = useState(53); const [sigE, setSigE] = useState(17);
  const [steps, setSteps] = useState<(HashStep | SignatureStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s = algo === "hash" ? simpleHashSteps(message) : digitalSignatureSteps(message, sigP, sigQ, sigE);
    setSteps(s); setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Hash & <span className="text-gradient">Digital Signatures</span></h1>
      <TheoryPanel title={algo === "hash" ? "Hash Functions" : "Digital Signatures"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="hash">Hash Function</TabsTrigger><TabsTrigger value="signature">Digital Signature</TabsTrigger></TabsList></Tabs>
          <div><Label>Message</Label><Input value={message} onChange={e => setMessage(e.target.value)} /></div>
          {algo === "signature" && (
            <div className="grid grid-cols-3 gap-3">
              <div><Label>p</Label><Input type="number" value={sigP} onChange={e => setSigP(+e.target.value)} /></div>
              <div><Label>q</Label><Input type="number" value={sigQ} onChange={e => setSigQ(+e.target.value)} /></div>
              <div><Label>e</Label><Input type="number" value={sigE} onChange={e => setSigE(+e.target.value)} /></div>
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
              {"phase" in current && current.phase && (
                <span className="inline-block px-2 py-0.5 rounded text-xs font-mono bg-primary/10 text-primary mb-3">{current.phase}</span>
              )}
              {"data" in current && <div className="p-4 bg-muted rounded font-mono text-sm break-all">{current.data}</div>}
              {"values" in current && (
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {Object.entries(current.values).map(([k, v]) => (
                    <div key={k} className="p-3 rounded-lg bg-muted/50">
                      <span className="text-xs text-muted-foreground">{k}</span>
                      <p className="font-mono font-bold text-primary text-sm">{String(v)}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
