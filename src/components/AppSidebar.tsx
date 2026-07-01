import {
  Cpu, HardDrive, MemoryStick, RefreshCw, Home, GitBranch, Lock,
  ArrowUpDown, Search, ChevronDown, Coins, Network, GitMerge, Crown,
  FileCode, Layers, BookText, Zap, KeyRound, Shield, Hash, Globe,
  TreePine, Swords, GraduationCap, Bot, FlaskConical, History,
  Trophy, BarChart3, Library, LogIn, LogOut, User
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar
} from "@/components/ui/sidebar";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const osItems = [
  { title: "CPU Scheduling", url: "/cpu-scheduling", icon: Cpu },
  { title: "Page Replacement", url: "/page-replacement", icon: RefreshCw },
  { title: "Disk Scheduling", url: "/disk-scheduling", icon: HardDrive },
  { title: "Memory Mgmt", url: "/memory-management", icon: MemoryStick },
  { title: "Process Sync", url: "/process-sync", icon: Lock },
  { title: "Deadlock", url: "/deadlock", icon: GitBranch },
];

const aoaItems = [
  { title: "Sorting", url: "/sorting", icon: ArrowUpDown },
  { title: "Binary Search", url: "/binary-search", icon: Search },
  { title: "Greedy", url: "/greedy", icon: Coins },
  { title: "Graph Algos", url: "/graph", icon: Network },
  { title: "Dynamic Prog", url: "/dp", icon: GitMerge },
  { title: "Backtracking", url: "/backtracking", icon: Crown },
];

const spccItems = [
  { title: "Assembler", url: "/spcc-assembler", icon: FileCode },
  { title: "Macro Processor", url: "/spcc-macro", icon: Layers },
  { title: "Parsing", url: "/spcc-parsing", icon: BookText },
  { title: "Code Gen & Opt", url: "/spcc-codegen", icon: Zap },
];

const cssItems = [
  { title: "Classical Enc.", url: "/crypto-classical", icon: KeyRound },
  { title: "Symmetric Key", url: "/crypto-symmetric", icon: Shield },
  { title: "Asymmetric Key", url: "/crypto-asymmetric", icon: Lock },
  { title: "Hash & Sigs", url: "/crypto-hash", icon: Hash },
  { title: "Firewall & IDS", url: "/crypto-network", icon: Globe },
];

const aiItems = [
  { title: "Search (BFS/DFS)", url: "/ai-search", icon: TreePine },
  { title: "Minimax & α-β", url: "/ai-minimax", icon: Swords },
  { title: "KNN & Bayes", url: "/ai-learning", icon: GraduationCap },
  { title: "Neural Net & RL", url: "/ai-neural", icon: Bot },
];

interface SidebarSectionProps {
  label: string;
  emoji: string;
  items: { title: string; url: string; icon: React.ComponentType<{ className?: string }> }[];
  collapsed: boolean;
}

function SidebarSection({ label, emoji, items, collapsed }: SidebarSectionProps) {
  const location = useLocation();
  const isActive = items.some((i) => location.pathname === i.url);

  return (
    <Collapsible defaultOpen={isActive}>
      <SidebarGroup className="py-0">
        <CollapsibleTrigger className="flex items-center justify-between w-full px-3 py-2 text-[11px] font-semibold text-muted-foreground uppercase tracking-widest hover:text-foreground transition-colors group">
          {!collapsed && (
            <span className="flex items-center gap-1.5">
              <span>{emoji}</span>
              <span>{label}</span>
            </span>
          )}
          {!collapsed && <ChevronDown className="h-3 w-3 transition-transform group-data-[state=open]:rotate-180" />}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                      activeClassName="bg-primary/10 text-primary font-medium"
                    >
                      <item.icon className="h-3.5 w-3.5 shrink-0" />
                      {!collapsed && <span className="truncate">{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  );
}

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border/60">
      <SidebarContent className="pt-0 flex flex-col">
        {!collapsed && (
          <div className="px-4 py-5 border-b border-sidebar-border/60">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center shrink-0 shadow-md">
                <span className="text-primary-foreground font-mono text-sm font-bold">AS</span>
              </div>
              <div>
                <h2 className="font-bold text-sm leading-tight tracking-tight">AlgoSim</h2>
                <p className="text-[11px] text-muted-foreground">Interactive Learning Lab</p>
              </div>
            </div>
          </div>
        )}

        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/" end className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                    <Home className="h-3.5 w-3.5 shrink-0" />
                    {!collapsed && <span>Dashboard</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/lab" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                    <FlaskConical className="h-3.5 w-3.5 shrink-0" />
                    {!collapsed && <span>Virtual Lab</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild>
                  <NavLink to="/algorithm-library" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                    <Library className="h-3.5 w-3.5 shrink-0" />
                    {!collapsed && <span>Algorithm Library</span>}
                  </NavLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {user && !collapsed && (
          <>
            <div className="h-px bg-sidebar-border/40 mx-3" />
            <SidebarGroup className="py-1">
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink to="/history" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                        <History className="h-3.5 w-3.5 shrink-0" />
                        <span>My History</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink to="/leaderboard" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                        <Trophy className="h-3.5 w-3.5 shrink-0" />
                        <span>Leaderboard</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <NavLink to="/analytics" className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm text-muted-foreground hover:text-foreground hover:bg-accent transition-colors" activeClassName="bg-primary/10 text-primary font-medium">
                        <BarChart3 className="h-3.5 w-3.5 shrink-0" />
                        <span>Analytics</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        <div className="h-px bg-sidebar-border/40 mx-3" />

        <SidebarSection label="Operating Systems" emoji="📘" items={osItems} collapsed={collapsed} />
        <SidebarSection label="Analysis of Algo" emoji="📊" items={aoaItems} collapsed={collapsed} />
        <SidebarSection label="SPCC" emoji="⚙️" items={spccItems} collapsed={collapsed} />
        <SidebarSection label="Cryptography" emoji="🔐" items={cssItems} collapsed={collapsed} />
        <SidebarSection label="Artificial Intel" emoji="🤖" items={aiItems} collapsed={collapsed} />

        {/* User section at bottom */}
        <div className="mt-auto border-t border-sidebar-border/60 p-3">
          {user ? (
            <div className="space-y-2">
              {!collapsed && (
                <div className="flex items-center gap-2 px-1">
                  <div className="h-7 w-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <span className="text-xs font-medium truncate">{profile?.display_name || user.email}</span>
                </div>
              )}
              <Button variant="ghost" size="sm" className="w-full justify-start text-xs text-muted-foreground hover:text-destructive" onClick={signOut}>
                <LogOut className="h-3.5 w-3.5 mr-2" />
                {!collapsed && "Sign Out"}
              </Button>
            </div>
          ) : (
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs" onClick={() => navigate("/auth")}>
              <LogIn className="h-3.5 w-3.5 mr-2" />
              {!collapsed && "Sign In"}
            </Button>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
