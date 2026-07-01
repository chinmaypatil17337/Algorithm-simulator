import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Code, Play, CheckCircle, Lightbulb, HelpCircle, FlaskConical, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface ExperimentConfig {
  id: string;
  title: string;
  aim: string;
  theory: string;
  algorithm: string[];
  pseudocode: string;
  expectedOutput: string;
  applications: string[];
  vivaQuestions: { q: string; a: string }[];
  conclusion: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  SimulationComponent: React.ComponentType;
}

export default function ExperimentLayout({ experiment }: { experiment: ExperimentConfig }) {
  const [activeTab, setActiveTab] = useState("theory");

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-[10px] font-mono border-primary/30 text-primary">Experiment</Badge>
          {experiment.timeComplexity && (
            <Badge className="text-[10px] font-mono bg-info/10 text-info border-0">{experiment.timeComplexity}</Badge>
          )}
          {experiment.spaceComplexity && (
            <Badge className="text-[10px] font-mono bg-success/10 text-success border-0">{experiment.spaceComplexity}</Badge>
          )}
        </div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{experiment.title}</h1>
      </div>

      {/* Aim */}
      <Card className="border-l-4 border-l-primary bg-primary/[0.02] shadow-sm">
        <CardContent className="pt-5 pb-5">
          <div className="flex items-start gap-3">
            <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <FlaskConical className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">Aim</p>
              <p className="text-sm leading-relaxed">{experiment.aim}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-4 md:grid-cols-7 w-full bg-muted/50 p-1 h-auto">
          {[
            { value: "theory", label: "Theory", icon: BookOpen },
            { value: "algorithm", label: "Algorithm", icon: FileText },
            { value: "pseudocode", label: "Code", icon: Code },
            { value: "simulation", label: "Simulate", icon: Play },
            { value: "output", label: "Output", icon: CheckCircle },
            { value: "applications", label: "Apps", icon: Lightbulb },
            { value: "viva", label: "Viva", icon: HelpCircle },
          ].map((tab) => (
            <TabsTrigger
              key={tab.value}
              value={tab.value}
              className="text-xs data-[state=active]:bg-card data-[state=active]:shadow-sm gap-1 py-2"
            >
              <tab.icon className="h-3 w-3 hidden md:inline shrink-0" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            <TabsContent value="theory" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Theory</CardTitle></CardHeader>
                <CardContent>
                  <p className="whitespace-pre-line leading-relaxed text-sm text-muted-foreground">{experiment.theory}</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="algorithm" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Algorithm / Steps</CardTitle></CardHeader>
                <CardContent>
                  <ol className="space-y-2.5">
                    {experiment.algorithm.map((step, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="flex items-center justify-center h-6 w-6 rounded-full bg-primary text-primary-foreground text-[11px] font-bold shrink-0 mt-0.5">{i + 1}</span>
                        <span className="text-sm leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="pseudocode" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Pseudocode</CardTitle></CardHeader>
                <CardContent>
                  <pre className="bg-muted/40 p-5 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre leading-relaxed border">{experiment.pseudocode}</pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="simulation" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center">
                      <Play className="h-3.5 w-3.5 text-primary" />
                    </div>
                    Interactive Simulation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <experiment.SimulationComponent />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="output" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Expected Output</CardTitle></CardHeader>
                <CardContent>
                  <pre className="bg-muted/40 p-5 rounded-lg font-mono text-xs overflow-x-auto whitespace-pre border">{experiment.expectedOutput}</pre>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="applications" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Real-World Applications</CardTitle></CardHeader>
                <CardContent>
                  <ul className="space-y-2.5">
                    {experiment.applications.map((app, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm">
                        <div className="h-5 w-5 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Lightbulb className="h-3 w-3 text-primary" />
                        </div>
                        <span className="leading-relaxed">{app}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="viva" className="mt-4">
              <Card className="shadow-sm">
                <CardHeader className="pb-3"><CardTitle className="text-base">Viva Questions</CardTitle></CardHeader>
                <CardContent className="space-y-3">
                  {experiment.vivaQuestions.map((vq, i) => (
                    <VivaQuestion key={i} index={i} q={vq.q} a={vq.a} />
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </motion.div>
        </AnimatePresence>
      </Tabs>

      {/* Conclusion */}
      <Card className="border-l-4 border-l-primary bg-primary/[0.02] shadow-sm">
        <CardContent className="pt-5 pb-5">
          <p className="font-semibold text-[11px] uppercase tracking-widest text-muted-foreground mb-1.5">Conclusion</p>
          <p className="text-sm leading-relaxed">{experiment.conclusion}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function VivaQuestion({ index, q, a }: { index: number; q: string; a: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="border rounded-lg overflow-hidden transition-colors hover:border-primary/20">
      <button onClick={() => setShow(!show)} className="w-full text-left flex items-start gap-2.5 p-3.5">
        <span className="font-bold text-primary text-xs mt-0.5">Q{index + 1}.</span>
        <span className="text-sm font-medium leading-relaxed">{q}</span>
      </button>
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mx-3.5 mb-3.5 ml-9 text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
              <span className="font-semibold text-foreground">Ans: </span>{a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
