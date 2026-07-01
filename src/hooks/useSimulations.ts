import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { Json } from "@/integrations/supabase/types";

export interface SimulationData {
  algorithm_name: string;
  category: string;
  input_params: Record<string, unknown>;
  output_results: Record<string, unknown>;
  execution_metrics: Record<string, unknown>;
}

export function useSaveSimulation() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: SimulationData) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("simulations").insert({
        user_id: user.id,
        algorithm_name: data.algorithm_name,
        category: data.category,
        input_params: data.input_params as unknown as Json,
        output_results: data.output_results as unknown as Json,
        execution_metrics: data.execution_metrics as unknown as Json,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["simulations"] });
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

export function useSimulationHistory() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["simulations", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("simulations")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user,
  });
}

export function useLeaderboard() {
  return useQuery({
    queryKey: ["leaderboard"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("leaderboard")
        .select("*, profiles(display_name)")
        .order("score", { ascending: true })
        .limit(50);
      if (error) throw error;
      return data;
    },
  });
}

export function useSaveLeaderboardScore() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: {
      algorithm_name: string;
      category: string;
      score: number;
      metric_name: string;
      metric_value: number;
    }) => {
      if (!user) throw new Error("Not authenticated");
      const { error } = await supabase.from("leaderboard").upsert(
        {
          user_id: user.id,
          algorithm_name: data.algorithm_name,
          category: data.category,
          score: data.score,
          metric_name: data.metric_name,
          metric_value: data.metric_value,
        },
        { onConflict: "user_id,algorithm_name,metric_name" }
      );
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["leaderboard"] }),
  });
}

export function useAnalytics() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ["analytics", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data: sims, error } = await supabase
        .from("simulations")
        .select("algorithm_name, category, created_at")
        .eq("user_id", user.id);
      if (error) throw error;

      const totalSimulations = sims.length;
      const algoCounts: Record<string, number> = {};
      const categoryCounts: Record<string, number> = {};
      sims.forEach((s) => {
        algoCounts[s.algorithm_name] = (algoCounts[s.algorithm_name] || 0) + 1;
        categoryCounts[s.category] = (categoryCounts[s.category] || 0) + 1;
      });

      const mostUsedAlgorithm = Object.entries(algoCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "N/A";
      const categoryBreakdown = Object.entries(categoryCounts).map(([name, count]) => ({ name, count }));

      return { totalSimulations, mostUsedAlgorithm, categoryBreakdown, algoCounts };
    },
    enabled: !!user,
  });
}
