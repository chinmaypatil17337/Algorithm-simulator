import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import Layout from "./components/Layout";
import Dashboard from "./pages/Index";
import Auth from "./pages/Auth";
import CpuScheduling from "./pages/CpuScheduling";
import PageReplacement from "./pages/PageReplacement";
import DiskScheduling from "./pages/DiskScheduling";
import MemoryManagement from "./pages/MemoryManagement";
import ProcessSync from "./pages/ProcessSync";
import Deadlock from "./pages/Deadlock";
import SortingVisualizer from "./pages/SortingVisualizer";
import BinarySearch from "./pages/BinarySearch";
import GreedyAlgorithms from "./pages/GreedyAlgorithms";
import GraphAlgorithms from "./pages/GraphAlgorithms";
import DPAlgorithms from "./pages/DPAlgorithms";
import BacktrackingAlgorithms from "./pages/BacktrackingAlgorithms";
import SPCCAssembler from "./pages/SPCCAssembler";
import SPCCMacro from "./pages/SPCCMacro";
import SPCCParsing from "./pages/SPCCParsing";
import SPCCCodegen from "./pages/SPCCCodegen";
import CryptoClassical from "./pages/CryptoClassical";
import CryptoSymmetric from "./pages/CryptoSymmetric";
import CryptoAsymmetric from "./pages/CryptoAsymmetric";
import CryptoHash from "./pages/CryptoHash";
import CryptoNetwork from "./pages/CryptoNetwork";
import AISearch from "./pages/AISearch";
import AIMinimax from "./pages/AIMinimax";
import AILearning from "./pages/AILearning";
import AINeural from "./pages/AINeural";
import VirtualLab from "./pages/VirtualLab";
import ExperimentPage from "./pages/ExperimentPage";
import SimulationHistory from "./pages/SimulationHistory";
import Leaderboard from "./pages/Leaderboard";
import Analytics from "./pages/Analytics";
import AlgorithmLibrary from "./pages/AlgorithmLibrary";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
}

const AppRoutes = () => (
  <Routes>
    <Route path="/auth" element={<Auth />} />
    <Route element={<Layout />}>
      <Route path="/" element={<Dashboard />} />
      <Route path="/cpu-scheduling" element={<CpuScheduling />} />
      <Route path="/page-replacement" element={<PageReplacement />} />
      <Route path="/disk-scheduling" element={<DiskScheduling />} />
      <Route path="/memory-management" element={<MemoryManagement />} />
      <Route path="/process-sync" element={<ProcessSync />} />
      <Route path="/deadlock" element={<Deadlock />} />
      <Route path="/sorting" element={<SortingVisualizer />} />
      <Route path="/binary-search" element={<BinarySearch />} />
      <Route path="/greedy" element={<GreedyAlgorithms />} />
      <Route path="/graph" element={<GraphAlgorithms />} />
      <Route path="/dp" element={<DPAlgorithms />} />
      <Route path="/backtracking" element={<BacktrackingAlgorithms />} />
      <Route path="/spcc-assembler" element={<SPCCAssembler />} />
      <Route path="/spcc-macro" element={<SPCCMacro />} />
      <Route path="/spcc-parsing" element={<SPCCParsing />} />
      <Route path="/spcc-codegen" element={<SPCCCodegen />} />
      <Route path="/crypto-classical" element={<CryptoClassical />} />
      <Route path="/crypto-symmetric" element={<CryptoSymmetric />} />
      <Route path="/crypto-asymmetric" element={<CryptoAsymmetric />} />
      <Route path="/crypto-hash" element={<CryptoHash />} />
      <Route path="/crypto-network" element={<CryptoNetwork />} />
      <Route path="/ai-search" element={<AISearch />} />
      <Route path="/ai-minimax" element={<AIMinimax />} />
      <Route path="/ai-learning" element={<AILearning />} />
      <Route path="/ai-neural" element={<AINeural />} />
      <Route path="/lab" element={<VirtualLab />} />
      <Route path="/lab/:subjectId/:expNum" element={<ExperimentPage />} />
      <Route path="/history" element={<ProtectedRoute><SimulationHistory /></ProtectedRoute>} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
      <Route path="/algorithm-library" element={<AlgorithmLibrary />} />
    </Route>
    <Route path="*" element={<NotFound />} />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
