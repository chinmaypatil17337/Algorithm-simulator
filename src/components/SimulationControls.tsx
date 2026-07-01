import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Play, Pause, SkipForward, SkipBack, RotateCcw, FastForward } from "lucide-react";
import { useEffect, useRef, useState, useCallback } from "react";

interface SimulationControlsProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  onReset: () => void;
}

export default function SimulationControls({
  currentStep,
  totalSteps,
  onStepChange,
  onReset,
}: SimulationControlsProps) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stop = useCallback(() => {
    setPlaying(false);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!playing) return;
    intervalRef.current = setInterval(() => {
      onStepChange(currentStep + 1);
    }, speed);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [playing, currentStep, speed, onStepChange]);

  useEffect(() => {
    if (currentStep >= totalSteps - 1) stop();
  }, [currentStep, totalSteps, stop]);

  const canPrev = currentStep > 0;
  const canNext = currentStep < totalSteps - 1;
  const progress = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  return (
    <div className="space-y-2">
      {/* Progress bar */}
      <div className="h-1 w-full bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-primary-glow rounded-full transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-muted/30 border">
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={onReset} title="Reset">
          <RotateCcw className="h-3.5 w-3.5" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" disabled={!canPrev} onClick={() => { stop(); onStepChange(currentStep - 1); }} title="Previous">
          <SkipBack className="h-3.5 w-3.5" />
        </Button>
        <Button size="icon" className="h-8 w-8 rounded-lg bg-primary hover:bg-primary/90" disabled={!canNext && !playing} onClick={() => playing ? stop() : setPlaying(true)} title={playing ? "Pause" : "Play"}>
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" disabled={!canNext} onClick={() => { stop(); onStepChange(currentStep + 1); }} title="Next">
          <SkipForward className="h-3.5 w-3.5" />
        </Button>
        <div className="flex items-center gap-2 ml-auto">
          <FastForward className="h-3 w-3 text-muted-foreground" />
          <Slider
            className="w-20"
            min={100}
            max={2000}
            step={100}
            value={[2100 - speed]}
            onValueChange={([v]) => setSpeed(2100 - v)}
          />
          <span className="text-[11px] text-muted-foreground font-mono tabular-nums w-14 text-right">
            {currentStep + 1}/{totalSteps}
          </span>
        </div>
      </div>
    </div>
  );
}
