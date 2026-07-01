import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { simplifiedDESSteps, DESStep, simplifiedAESSteps, AESStep } from "@/lib/crypto-algorithms";

const theories: Record<string, TheoryData> = {
  des: { definition: "DES (Data Encryption Standard) is a symmetric block cipher using 56-bit key on 64-bit blocks through 16 Feistel rounds with permutations, substitution, and XOR.", timeComplexity: "O(1) per block", spaceComplexity: "O(1)", advantages: ["Well-studied algorithm", "Hardware efficient"], disadvantages: ["56-bit key is too short", "Vulnerable to brute force"], applications: ["Legacy banking systems", "Historical encryption", "3DES still used"] },
  aes: { definition: "AES (Advanced Encryption Standard) uses SubBytes, ShiftRows, MixColumns, and AddRoundKey operations over 10/12/14 rounds for 128/192/256-bit keys.", timeComplexity: "O(1) per block", spaceComplexity: "O(1)", advantages: ["Very secure", "Fast in hardware/software", "Standard worldwide"], disadvantages: ["Complex implementation", "Side-channel attacks possible"], applications: ["HTTPS/TLS", "Disk encryption", "WiFi (WPA2)", "VPNs"] },
};

export default function CryptoSymmetric() {
  const [algo, setAlgo] = useState("des");
  const [desPlain, setDesPlain] = useState("10110100");
  const [desKey, setDesKey] = useState("1010101010");
  const [aesPlain, setAesPlain] = useState("3A7F");
  const [steps, setSteps] = useState<(DESStep | AESStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s = algo === "des" ? simplifiedDESSteps(desPlain, desKey) : simplifiedAESSteps(aesPlain);
    setSteps(s); setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Symmetric Key <span className="text-gradient">Algorithms</span></h1>
      <TheoryPanel title={algo === "des" ? "DES" : "AES"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="des">Simplified DES</TabsTrigger><TabsTrigger value="aes">Simplified AES</TabsTrigger></TabsList></Tabs>
          {algo === "des" ? (
            <div className="grid grid-cols-2 gap-3">
              <div><Label>8-bit Plaintext</Label><Input value={desPlain} onChange={e => setDesPlain(e.target.value)} className="font-mono" /></div>
              <div><Label>10-bit Key</Label><Input value={desKey} onChange={e => setDesKey(e.target.value)} className="font-mono" /></div>
            </div>
          ) : (
            <div><Label>4-hex Plaintext (e.g. 3A7F)</Label><Input value={aesPlain} onChange={e => setAesPlain(e.target.value)} className="font-mono" /></div>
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
              {"state" in current ? (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Round {current.round} — {current.phase}</p>
                  <div className="grid grid-cols-2 gap-2 max-w-xs">
                    {(current as AESStep).state.flat().map((cell, i) => (
                      <div key={i} className="p-3 text-center font-mono font-bold rounded bg-primary/10 text-primary">{cell}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">Round {(current as DESStep).round} — {(current as DESStep).phase}</p>
                  <div className="p-4 bg-muted rounded font-mono text-lg tracking-widest">{(current as DESStep).data}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
