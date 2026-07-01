import { useParams, Link } from "react-router-dom";
import ExperimentLayout from "@/components/ExperimentLayout";
import { subjects } from "@/data/lab-experiments";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function ExperimentPage() {
  const { subjectId, expNum } = useParams();
  const subject = subjects.find((s) => s.id === subjectId);
  const expIndex = parseInt(expNum || "1") - 1;
  const experiment = subject?.experiments[expIndex];

  if (!subject || !experiment) {
    return (
      <div className="max-w-4xl mx-auto text-center py-20">
        <h1 className="text-2xl font-bold mb-4">Experiment Not Found</h1>
        <Link to="/lab"><Button>Back to Virtual Lab</Button></Link>
      </div>
    );
  }

  return (
    <div>
      <div className="max-w-5xl mx-auto mb-4">
        <Link to="/lab" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" />
          {subject.icon} {subject.name}
        </Link>
      </div>
      <ExperimentLayout experiment={experiment} />
    </div>
  );
}
