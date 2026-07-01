import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SimulationControls from "@/components/SimulationControls";
import StepExplanation from "@/components/StepExplanation";
import TheoryPanel, { TheoryData } from "@/components/TheoryPanel";
import { rsaSteps, RSAStep, diffieHellmanSteps, DHStep } from "@/lib/crypto-algorithms";

const theories: Record<string, TheoryData> = {
  rsa: { definition: "RSA is an asymmetric cryptosystem using the difficulty of factoring large semiprimes. Public key encrypts, private key decrypts.", timeComplexity: "O(n³) key gen", spaceComplexity: "O(n)", advantages: ["Strong security", "Key distribution solved", "Digital signatures"], disadvantages: ["Slow for large data", "Requires large keys"], applications: ["HTTPS/TLS", "Email encryption (PGP)", "Digital signatures"] },
  dh: { definition: "Diffie-Hellman enables two parties to establish a shared secret over an insecure channel using discrete logarithm difficulty.", timeComplexity: "O(n³) modular exp", spaceComplexity: "O(1)", advantages: ["No pre-shared secret needed", "Perfect forward secrecy"], disadvantages: ["Vulnerable to MITM without auth", "No authentication built in"], applications: ["TLS/SSL key exchange", "VPN tunnels", "IPsec"] },
};

export default function CryptoAsymmetric() {
  const [algo, setAlgo] = useState("rsa");
  const [p, setP] = useState(61); const [q, setQ] = useState(53); const [e, setE] = useState(17); const [msg, setMsg] = useState(42);
  const [dhP, setDhP] = useState(23); const [dhG, setDhG] = useState(5); const [dhA, setDhA] = useState(6); const [dhB, setDhB] = useState(15);
  const [steps, setSteps] = useState<(RSAStep | DHStep)[]>([]);
  const [step, setStep] = useState(0);

  const run = () => {
    const s = algo === "rsa" ? rsaSteps(p, q, e, msg) : diffieHellmanSteps(dhP, dhG, dhA, dhB);
    setSteps(s); setStep(0);
  };
  const handleStepChange = useCallback((s: number) => setStep(Math.max(0, Math.min(s, steps.length - 1))), [steps.length]);
  const current = steps[step] as any;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Asymmetric Key <span className="text-gradient">Algorithms</span></h1>
      <TheoryPanel title={algo === "rsa" ? "RSA" : "Diffie-Hellman"} theory={theories[algo]} />
      <Card>
        <CardHeader><CardTitle>Configuration</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Tabs value={algo} onValueChange={setAlgo}><TabsList><TabsTrigger value="rsa">RSA</TabsTrigger><TabsTrigger value="dh">Diffie-Hellman</TabsTrigger></TabsList></Tabs>
          {algo === "rsa" ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div><Label>p (prime)</Label><Input type="number" value={p} onChange={ev => setP(+ev.target.value)} /></div>
              <div><Label>q (prime)</Label><Input type="number" value={q} onChange={ev => setQ(+ev.target.value)} /></div>
              <div><Label>e (public exp)</Label><Input type="number" value={e} onChange={ev => setE(+ev.target.value)} /></div>
              <div><Label>Message (M)</Label><Input type="number" value={msg} onChange={ev => setMsg(+ev.target.value)} /></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div><Label>p (prime)</Label><Input type="number" value={dhP} onChange={ev => setDhP(+ev.target.value)} /></div>
              <div><Label>g (generator)</Label><Input type="number" value={dhG} onChange={ev => setDhG(+ev.target.value)} /></div>
              <div><Label>a (Alice private)</Label><Input type="number" value={dhA} onChange={ev => setDhA(+ev.target.value)} /></div>
              <div><Label>b (Bob private)</Label><Input type="number" value={dhB} onChange={ev => setDhB(+ev.target.value)} /></div>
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
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(current.values || {}).map(([k, v]) => (
                  <div key={k} className="p-3 rounded-lg bg-muted/50">
                    <span className="text-xs text-muted-foreground uppercase">{k}</span>
                    <p className="font-mono font-bold text-primary">{String(v)}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
