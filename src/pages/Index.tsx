import { Link } from "react-router-dom";
import { Cpu, RefreshCw, HardDrive, MemoryStick, ArrowRight, Lock, GitBranch, ArrowUpDown, Search, Coins, Network, GitMerge, Crown, FileCode, Layers, BookText, Zap, KeyRound, Shield, Hash, Globe, TreePine, Swords, GraduationCap, Bot, FlaskConical, Beaker } from "lucide-react";
import { motion } from "framer-motion";

const osModules = [
  { title: "CPU Scheduling", description: "FCFS, SJF, Round Robin, Priority with Gantt charts", icon: Cpu, href: "/cpu-scheduling", algorithms: ["FCFS", "SJF", "Round Robin", "Priority"] },
  { title: "Page Replacement", description: "FIFO, LRU, Optimal with frame visualization", icon: RefreshCw, href: "/page-replacement", algorithms: ["FIFO", "LRU", "Optimal"] },
  { title: "Disk Scheduling", description: "FCFS, SSTF, SCAN, C-SCAN with head movement", icon: HardDrive, href: "/disk-scheduling", algorithms: ["FCFS", "SSTF", "SCAN", "C-SCAN"] },
  { title: "Memory Management", description: "First Fit, Best Fit, Worst Fit allocation", icon: MemoryStick, href: "/memory-management", algorithms: ["First Fit", "Best Fit", "Worst Fit"] },
  { title: "Process Sync", description: "Producer-Consumer, Dining Philosophers, Readers-Writers", icon: Lock, href: "/process-sync", algorithms: ["Producer-Consumer", "Dining Philosophers"] },
  { title: "Deadlock", description: "Banker's Algorithm and Deadlock Detection", icon: GitBranch, href: "/deadlock", algorithms: ["Banker's", "Detection"] },
];

const aoaModules = [
  { title: "Sorting", description: "Bubble Sort, Merge Sort, Quick Sort with animated bars", icon: ArrowUpDown, href: "/sorting", algorithms: ["Bubble", "Merge", "Quick"] },
  { title: "Binary Search", description: "Divide-and-conquer search with pointer visualization", icon: Search, href: "/binary-search", algorithms: ["Binary Search"] },
  { title: "Greedy", description: "Fractional Knapsack, Job Sequencing, Huffman Coding", icon: Coins, href: "/greedy", algorithms: ["Knapsack", "Job Seq", "Huffman"] },
  { title: "Graph Algorithms", description: "Dijkstra, Prim, Kruskal, Floyd-Warshall, Bellman-Ford", icon: Network, href: "/graph", algorithms: ["Dijkstra", "Prim", "Kruskal", "Floyd", "Bellman"] },
  { title: "Dynamic Programming", description: "0/1 Knapsack, LCS, Matrix Chain Multiplication", icon: GitMerge, href: "/dp", algorithms: ["0/1 Knapsack", "LCS", "MCM"] },
  { title: "Backtracking", description: "N-Queens, Sum of Subsets, Graph Coloring", icon: Crown, href: "/backtracking", algorithms: ["N-Queens", "Subsets", "Coloring"] },
];

const spccModules = [
  { title: "Assembler", description: "Pass 1 & Pass 2 with Symbol Table, Literal Table, IC", icon: FileCode, href: "/spcc-assembler", algorithms: ["Pass 1", "Pass 2"] },
  { title: "Macro Processor", description: "Macro definition & expansion with MNT, MDT, ALA", icon: Layers, href: "/spcc-macro", algorithms: ["Pass 1", "Pass 2"] },
  { title: "Parsing", description: "FIRST/FOLLOW, LL(1) Table, Shift-Reduce Parser", icon: BookText, href: "/spcc-parsing", algorithms: ["FIRST", "FOLLOW", "LL(1)", "SR"] },
  { title: "Code Gen & Opt", description: "Three Address Code, Constant Folding, CSE, DCE", icon: Zap, href: "/spcc-codegen", algorithms: ["TAC", "Optimization"] },
];

const cssModules = [
  { title: "Classical Encryption", description: "Caesar cipher, Substitution cipher with step-by-step", icon: KeyRound, href: "/crypto-classical", algorithms: ["Caesar", "Substitution"] },
  { title: "Symmetric Key", description: "Simplified DES and AES with round visualization", icon: Shield, href: "/crypto-symmetric", algorithms: ["DES", "AES"] },
  { title: "Asymmetric Key", description: "RSA encryption/decryption, Diffie-Hellman key exchange", icon: Lock, href: "/crypto-asymmetric", algorithms: ["RSA", "Diffie-Hellman"] },
  { title: "Hash & Signatures", description: "Hash functions, digital signature sign/verify flow", icon: Hash, href: "/crypto-hash", algorithms: ["Hash", "Digital Sig"] },
  { title: "Firewall & IDS", description: "Packet filter rule matching, IDS pattern detection", icon: Globe, href: "/crypto-network", algorithms: ["Firewall", "IDS"] },
];

const aiModules = [
  { title: "Search Algorithms", description: "BFS, DFS, A* with graph traversal visualization", icon: TreePine, href: "/ai-search", algorithms: ["BFS", "DFS", "A*"] },
  { title: "Minimax & Alpha-Beta", description: "Game tree search with pruning visualization", icon: Swords, href: "/ai-minimax", algorithms: ["Minimax", "α-β Pruning"] },
  { title: "ML Classification", description: "K-NN distance voting, Naive Bayes probability", icon: GraduationCap, href: "/ai-learning", algorithms: ["K-NN", "Naive Bayes"] },
  { title: "Neural Net & RL", description: "Forward pass computation, Q-Learning table updates", icon: Bot, href: "/ai-neural", algorithms: ["Neural Net", "Q-Learning"] },
];

const sections = [
  { title: "Operating Systems", emoji: "📘", modules: osModules, color: "from-blue-500/10 to-cyan-500/5" },
  { title: "Analysis of Algorithms", emoji: "📊", modules: aoaModules, color: "from-emerald-500/10 to-teal-500/5" },
  { title: "SPCC", emoji: "⚙️", modules: spccModules, color: "from-amber-500/10 to-orange-500/5" },
  { title: "Cryptography & Security", emoji: "🔐", modules: cssModules, color: "from-rose-500/10 to-pink-500/5" },
  { title: "Artificial Intelligence", emoji: "🤖", modules: aiModules, color: "from-violet-500/10 to-purple-500/5" },
];

function ModuleCard({ mod, index }: { mod: typeof osModules[0]; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
    >
      <Link to={mod.href} className="group block h-full">
        <div className="algo-card h-full flex flex-col">
          <div className="flex items-start gap-3.5">
            <div className="h-10 w-10 rounded-xl bg-primary/8 flex items-center justify-center shrink-0 group-hover:bg-primary/15 group-hover:scale-105 transition-all duration-300">
              <mod.icon className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className="font-semibold text-sm tracking-tight">{mod.title}</h3>
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-300" />
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3 line-clamp-2">{mod.description}</p>
              <div className="flex flex-wrap gap-1">
                {mod.algorithms.map((algo) => (
                  <span key={algo} className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded-md bg-secondary text-secondary-foreground">{algo}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const totalAlgorithms = sections.reduce((acc, s) => acc + s.modules.reduce((a, m) => a + m.algorithms.length, 0), 0);
  const totalModules = sections.reduce((acc, s) => acc + s.modules.length, 0);

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Hero */}
      <div className="relative mb-10">
        <div className="absolute inset-0 bg-dot-pattern opacity-30 rounded-2xl" />
        <div className="relative py-8 md:py-12 px-6 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary-glow flex items-center justify-center">
                <Beaker className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xs font-semibold text-primary uppercase tracking-widest">Interactive Learning Platform</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-3">
              Algorithm{" "}
              <span className="text-gradient">Simulations</span>
            </h1>
            <p className="text-muted-foreground text-base md:text-lg max-w-xl leading-relaxed">
              Step-by-step visualizations for Mumbai University BE Sem 6 practicals. Learn by interacting.
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="flex flex-wrap gap-3 mt-6"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="stat-badge bg-primary/10 text-primary">
              {sections.length} Subjects
            </div>
            <div className="stat-badge bg-info/10 text-info">
              {totalModules} Modules
            </div>
            <div className="stat-badge bg-success/10 text-success">
              {totalAlgorithms}+ Algorithms
            </div>
            <Link to="/lab" className="stat-badge bg-warning/10 text-warning hover:bg-warning/15 transition-colors cursor-pointer">
              <FlaskConical className="h-3.5 w-3.5" />
              25 Lab Experiments
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Sections */}
      {sections.map((section, si) => (
        <div key={section.title} className="mb-10">
          <motion.div
            className="flex items-center gap-2.5 mb-4"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: si * 0.08 }}
          >
            <span className="text-lg">{section.emoji}</span>
            <h2 className="text-base font-bold tracking-tight">{section.title}</h2>
            <div className="flex-1 h-px bg-border ml-2" />
            <span className="text-xs text-muted-foreground font-mono">{section.modules.length} modules</span>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {section.modules.map((mod, mi) => (
              <ModuleCard key={mod.title} mod={mod} index={si * 6 + mi} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
