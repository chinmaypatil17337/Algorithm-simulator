import { useState } from "react";
import { Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, FlaskConical } from "lucide-react";
import { subjects } from "@/data/lab-experiments";
import { motion } from "framer-motion";

export default function VirtualLab() {
  const [activeSubject, setActiveSubject] = useState(subjects[0].id);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
            <FlaskConical className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              Virtual <span className="text-gradient">Lab</span>
            </h1>
            <p className="text-muted-foreground text-sm">Structured experiments for Mumbai University BE Sem 6 practicals</p>
          </div>
        </div>
      </div>

      <Tabs value={activeSubject} onValueChange={setActiveSubject}>
        <TabsList className="flex flex-wrap h-auto gap-1 mb-6 bg-muted/40 p-1">
          {subjects.map((s) => (
            <TabsTrigger key={s.id} value={s.id} className="text-xs md:text-sm data-[state=active]:bg-card data-[state=active]:shadow-sm py-2">
              {s.icon} {s.name.split(" ").slice(0, 2).join(" ")}
            </TabsTrigger>
          ))}
        </TabsList>

        {subjects.map((subject) => (
          <TabsContent key={subject.id} value={subject.id}>
            <div className="mb-5 flex items-center gap-2.5">
              <span className="text-xl">{subject.icon}</span>
              <div>
                <h2 className="text-lg font-bold tracking-tight">{subject.name}</h2>
                <p className="text-xs text-muted-foreground">{subject.experiments.length} structured experiments</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {subject.experiments.map((exp, i) => (
                <motion.div
                  key={exp.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: i * 0.05 }}
                >
                  <Link to={`/lab/${subject.id}/${i + 1}`} className="group block h-full">
                    <Card className="h-full transition-all duration-300 hover:shadow-md hover:border-primary/20 shadow-sm">
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-1.5">
                            <Badge variant="outline" className="text-[10px] font-mono border-primary/30 text-primary">Exp {i + 1}</Badge>
                            {exp.timeComplexity && <Badge className="text-[10px] font-mono bg-info/10 text-info border-0">{exp.timeComplexity}</Badge>}
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                        </div>
                        <CardTitle className="text-sm mt-2 tracking-tight leading-snug">{exp.title.replace(/^Exp \d+: /, "")}</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{exp.aim}</p>
                      </CardContent>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
