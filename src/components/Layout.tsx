import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Outlet, useLocation } from "react-router-dom";
import { Cpu, RefreshCw, HardDrive, MemoryStick, Lock, GitBranch, ArrowUpDown, Search, Coins, Network, GitMerge, Crown, FileCode, Layers, BookText, Zap, KeyRound, Shield, Hash, Globe, TreePine, Swords, GraduationCap, Bot, FlaskConical, Home, History, Trophy, BarChart3, Library } from "lucide-react";

const routeLabels: Record<string, { label: string; icon: React.ComponentType<{ className?: string }> }> = {
  "/": { label: "Dashboard", icon: Home },
  "/lab": { label: "Virtual Lab", icon: FlaskConical },
  "/cpu-scheduling": { label: "CPU Scheduling", icon: Cpu },
  "/page-replacement": { label: "Page Replacement", icon: RefreshCw },
  "/disk-scheduling": { label: "Disk Scheduling", icon: HardDrive },
  "/memory-management": { label: "Memory Management", icon: MemoryStick },
  "/process-sync": { label: "Process Sync", icon: Lock },
  "/deadlock": { label: "Deadlock", icon: GitBranch },
  "/sorting": { label: "Sorting", icon: ArrowUpDown },
  "/binary-search": { label: "Binary Search", icon: Search },
  "/greedy": { label: "Greedy Algorithms", icon: Coins },
  "/graph": { label: "Graph Algorithms", icon: Network },
  "/dp": { label: "Dynamic Programming", icon: GitMerge },
  "/backtracking": { label: "Backtracking", icon: Crown },
  "/spcc-assembler": { label: "Assembler", icon: FileCode },
  "/spcc-macro": { label: "Macro Processor", icon: Layers },
  "/spcc-parsing": { label: "Parsing", icon: BookText },
  "/spcc-codegen": { label: "Code Gen & Opt", icon: Zap },
  "/crypto-classical": { label: "Classical Encryption", icon: KeyRound },
  "/crypto-symmetric": { label: "Symmetric Key", icon: Shield },
  "/crypto-asymmetric": { label: "Asymmetric Key", icon: Lock },
  "/crypto-hash": { label: "Hash & Signatures", icon: Hash },
  "/crypto-network": { label: "Firewall & IDS", icon: Globe },
  "/ai-search": { label: "AI Search", icon: TreePine },
  "/ai-minimax": { label: "Minimax & α-β", icon: Swords },
  "/ai-learning": { label: "KNN & Naive Bayes", icon: GraduationCap },
  "/ai-neural": { label: "Neural Net & RL", icon: Bot },
  "/history": { label: "Simulation History", icon: History },
  "/leaderboard": { label: "Leaderboard", icon: Trophy },
  "/analytics": { label: "Analytics", icon: BarChart3 },
  "/algorithm-library": { label: "Algorithm Library", icon: Library },
};

export default function Layout() {
  const location = useLocation();
  const current = routeLabels[location.pathname];

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center border-b border-border/60 px-4 gap-3 bg-card/60 backdrop-blur-lg sticky top-0 z-20">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <div className="h-5 w-px bg-border" />
            <div className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shadow-sm">
                <span className="text-primary-foreground font-mono text-[10px] font-bold tracking-tight">AS</span>
              </div>
              <span className="font-semibold text-sm hidden sm:inline tracking-tight">AlgoSim</span>
            </div>
            {current && location.pathname !== "/" && (
              <>
                <span className="text-muted-foreground/40 text-xs hidden sm:inline">/</span>
                <div className="flex items-center gap-1.5 text-muted-foreground">
                  <current.icon className="h-3.5 w-3.5" />
                  <span className="text-xs font-medium hidden sm:inline">{current.label}</span>
                </div>
              </>
            )}
          </header>
          <main className="flex-1 p-4 md:p-8 overflow-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
