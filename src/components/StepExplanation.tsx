import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare } from "lucide-react";

interface StepExplanationProps {
  step: number;
  explanation: string;
  detail?: string;
}

export default function StepExplanation({ step, explanation, detail }: StepExplanationProps) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={step}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.2 }}
        className="p-4 rounded-xl border bg-primary/[0.03] border-primary/15"
      >
        <div className="flex items-start gap-2.5">
          <div className="h-6 w-6 rounded-md bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
            <MessageSquare className="h-3 w-3 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium leading-relaxed">Step {step + 1}: {explanation}</p>
            {detail && <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{detail}</p>}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
