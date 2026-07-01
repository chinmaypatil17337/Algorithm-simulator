import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { BookOpen, Clock, HardDrive, Loader2, Search } from "lucide-react";
import { useState } from "react";

export default function AlgorithmLibrary() {
  const [search, setSearch] = useState("");

  const { data: algorithms, isLoading } = useQuery({
    queryKey: ["algorithms"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("algorithms")
        .select("*")
        .order("category")
        .order("name");
      if (error) throw error;
      return data;
    },
  });

  const filtered = algorithms?.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto animate-fade-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Algorithm <span className="text-gradient">Library</span>
        </h1>
        <p className="text-muted-foreground text-sm">Browse algorithm reference material from the database</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search algorithms..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : !filtered?.length ? (
        <Card className="glass-card">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <BookOpen className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="font-semibold text-lg">No algorithms found</h3>
            <p className="text-muted-foreground text-sm mt-1">
              {algorithms?.length ? "Try a different search term" : "Algorithm data will be populated soon"}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((algo) => (
            <Card key={algo.id} className="glass-card hover:border-primary/20 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base">{algo.name}</CardTitle>
                  <Badge variant="secondary" className="text-[10px] shrink-0">{algo.category}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{algo.description}</p>
                <div className="flex gap-4 text-xs">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3 w-3" /> Time: <span className="font-mono text-foreground">{algo.time_complexity}</span>
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <HardDrive className="h-3 w-3" /> Space: <span className="font-mono text-foreground">{algo.space_complexity}</span>
                  </span>
                </div>
                {algo.pseudocode && (
                  <pre className="bg-muted/50 rounded-lg p-3 text-xs font-mono overflow-auto max-h-32">{algo.pseudocode}</pre>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
