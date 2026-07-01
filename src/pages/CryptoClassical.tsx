import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { caesarSteps, CaesarStep, substitutionSteps, SubstitutionStep } from "@/lib/crypto-algorithms";

const theories: Record<string, TheoryData> = {
  caesar: { definition: "Caesar cipher shifts each letter by a fixed number of positions in the alphabet. It's one of the simplest substitution ciphers.", timeComplexity: "O(n)", spaceComplexity: "O(n)", advantages: ["Simple to implement", "Good for learning basics"], disadvantages: ["Easily broken by frequency analysis", "Only 25 possible keys"], applications: ["Historical military communication", "ROT13 encoding", "Basic obfuscation"] },
  substitution: { definition: "Each letter maps to a unique different letter via a 26-letter key. More secure than Caesar but still vulnerable to frequency analysis.", timeComplexity: "O(n)", spaceComplexity: "O(1)", advantages: ["Large key space (26!)", "Simple substitution"], disadvantages: ["Vulnerable to frequency analysis", "Key distribution problem"], applications: ["Classical cryptography", "Puzzle games", "Educational purposes"] },
};

export default function CryptoClassical() {
  const [algo, setAlgo] = useState("caesar");
  const [text, setText] = useState("HELLO WORLD");
  const [shift, setShift] = useState(3);
  const [subKey, setSubKey] = useState("QWERTYUIOPASDFGHJKLZXCVBNM");
  const [decrypt, setDecrypt] = useState(false);
  const [steps, setSteps] = useState<(CaesarStep | SubstitutionStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s = algo === "caesar" ? caesarSteps(text, shift, decrypt) : substitutionSteps(text, subKey, decrypt);
    setSteps(s); setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Classical <span className="text-gradient">Encryption</span></h1>
      <TheoryPanel title={algo === "caesar" ? "Caesar Cipher" : "Substitution Cipher"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="caesar">Caesar</TabsTrigger><TabsTrigger value="substitution">Substitution</TabsTrigger></TabsList></Tabs>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><Label>Plaintext / Ciphertext</Label><Input value={text} onChange={e => setText(e.target.value)} /></div>
            {algo === "caesar" && <div><Label>Shift</Label><Input type="number" value={shift} onChange={e => setShift(+e.target.value)} /></div>}
            {algo === "substitution" && <div><Label>Key (26 letters)</Label><Input value={subKey} onChange={e => setSubKey(e.target.value)} className="font-mono text-xs" /></div>}
          </div>
          <div className="flex gap-2">
            <Button variant={!decrypt ? "default" : "outline"} onClick={() => setDecrypt(false)}>Encrypt</Button>
            <Button variant={decrypt ? "default" : "outline"} onClick={() => setDecrypt(true)}>Decrypt</Button>
            <Button onClick={run} className="ml-auto">Run</Button>
          </div>
        </CardContent>
      </Card>
      {steps.length > 0 && (
        <>
          <SimulationControls currentStep={step} totalSteps={steps.length} onStepChange={handleStepChange} onReset={() => setStep(0)} />
          <StepExplanation step={step} explanation={current.explanation} detail={current.detail} />
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-1 font-mono text-lg">
                {text.split("").map((c, i) => (
                  <div key={i} className={`flex flex-col items-center px-2 py-1 rounded ${i === current.charIndex ? "bg-primary text-primary-foreground" : i < current.charIndex ? "bg-muted" : ""}`}>
                    <span className="text-xs text-muted-foreground">{c}</span>
                    <span>↓</span>
                    <span className="font-bold">{i <= current.charIndex ? (steps[i] as any)?.shifted || (steps[i] as any)?.mapped || c : "?"}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 p-3 bg-muted rounded font-mono">
                <span className="text-sm text-muted-foreground">Result: </span>{current.result}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
