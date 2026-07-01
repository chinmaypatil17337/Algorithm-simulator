import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { BookOpen, ChevronDown } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface TheoryData {
  definition: string;
  timeComplexity: string;
  spaceComplexity: string;
  advantages: string[];
  disadvantages: string[];
  applications: string[];
}

interface TheoryPanelProps {
  title: string;
  theory: TheoryData;
}

export default function TheoryPanel({ title, theory }: TheoryPanelProps) {
  const [open, setOpen] = useState(false);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="algo-card w-full cursor-pointer flex items-center justify-between group transition-all">
        <div className="flex items-center gap-2.5">
          <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/15 transition-colors">
            <BookOpen className="h-3.5 w-3.5 text-primary" />
          </div>
          <span className="font-semibold text-sm tracking-tight">{title} — Theory</span>
        </div>
        <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="mt-2 algo-card space-y-5 text-sm"
            >
              <div>
                <h4 className="font-semibold text-[11px] text-muted-foreground uppercase tracking-widest mb-1.5">Definition</h4>
                <p className="leading-relaxed">{theory.definition}</p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-muted/40 border">
                  <span className="text-[11px] text-muted-foreground font-medium">Time Complexity</span>
                  <p className="font-mono font-bold text-primary mt-0.5">{theory.timeComplexity}</p>
                </div>
                <div className="p-3.5 rounded-lg bg-muted/40 border">
                  <span className="text-[11px] text-muted-foreground font-medium">Space Complexity</span>
                  <p className="font-mono font-bold text-primary mt-0.5">{theory.spaceComplexity}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <h4 className="font-semibold text-[11px] text-muted-foreground uppercase tracking-widest mb-2">✅ Advantages</h4>
                  <ul className="space-y-1.5">
                    {theory.advantages.map((a, i) => (
                      <li key={i} className="flex items-start gap-2 text-success">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-success shrink-0" />
                        <span className="text-foreground">{a}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-[11px] text-muted-foreground uppercase tracking-widest mb-2">❌ Disadvantages</h4>
                  <ul className="space-y-1.5">
                    {theory.disadvantages.map((d, i) => (
                      <li key={i} className="flex items-start gap-2 text-destructive">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-destructive shrink-0" />
                        <span className="text-foreground">{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-[11px] text-muted-foreground uppercase tracking-widest mb-2">🌍 Applications</h4>
                <ul className="space-y-1.5">
                  {theory.applications.map((a, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CollapsibleContent>
    </Collapsible>
  );
}
