// Macro Processor Pass 1 & Pass 2 Logic

export interface MNTEntry {
  index: number;
  name: string;
  numParams: number;
  mdtIndex: number;
}

export interface MDTEntry {
  index: number;
  line: string;
}

export interface ALAEntry {
  index: number;
  param: string;
}

export interface MacroPass1Step {
  line: string;
  action: string;
  explanation: string;
  detail: string;
  mnt: MNTEntry[];
  mdt: MDTEntry[];
  ala: ALAEntry[];
  insideMacro: boolean;
}

export interface MacroPass2Step {
  line: string;
  action: string;
  explanation: string;
  detail: string;
  expandedCode: string[];
  ala: ALAEntry[];
}

export function macroPass1Steps(source: string): MacroPass1Step[] {
  const lines = source.split("\n").filter((l) => l.trim());
  const steps: MacroPass1Step[] = [];
  const mnt: MNTEntry[] = [];
  const mdt: MDTEntry[] = [];
  let ala: ALAEntry[] = [];
  let insideMacro = false;
  let mdtIdx = 0;

  for (const line of lines) {
    const trimmed = line.trim();
    const parts = trimmed.split(/\s+/);

    if (parts[0] === "MACRO") {
      insideMacro = true;
      ala = [];
      steps.push({
        line: trimmed, action: "MACRO keyword found — start macro definition",
        explanation: "The MACRO keyword signals the beginning of a macro definition.",
        detail: "Next line will contain the macro name and parameters.",
        mnt: [...mnt], mdt: [...mdt], ala: [...ala], insideMacro,
      });
      continue;
    }

    if (insideMacro && mnt.length === steps.filter((s) => s.action.includes("MACRO keyword")).length - 0 && !mnt.find((m) => m.mdtIndex === mdtIdx)) {
      // This is the macro prototype line
      const macroName = parts[0];
      const params = parts.slice(1).map((p) => p.replace(",", ""));
      params.forEach((p, i) => ala.push({ index: i, param: p }));
      mnt.push({ index: mnt.length, name: macroName, numParams: params.length, mdtIndex: mdtIdx });
      steps.push({
        line: trimmed, action: `Macro '${macroName}' registered in MNT (index ${mnt.length - 1})`,
        explanation: `The prototype statement defines the macro name and its formal parameters.`,
        detail: `Parameters: ${params.join(", ") || "none"}. MDT pointer = ${mdtIdx}.`,
        mnt: [...mnt], mdt: [...mdt], ala: [...ala], insideMacro,
      });
      continue;
    }

    if (parts[0] === "MEND") {
      mdt.push({ index: mdtIdx++, line: "MEND" });
      insideMacro = false;
      steps.push({
        line: trimmed, action: "MEND — end of macro definition",
        explanation: "MEND marks the end of the macro body. The definition is now stored in MDT.",
        detail: `MDT now has ${mdt.length} entries.`,
        mnt: [...mnt], mdt: [...mdt], ala: [...ala], insideMacro,
      });
      continue;
    }

    if (insideMacro) {
      // Replace params with positional notation
      let storedLine = trimmed;
      ala.forEach((a) => {
        storedLine = storedLine.replace(new RegExp(`\\b${a.param.replace("&", "\\&")}\\b`, "g"), `#${a.index}`);
      });
      mdt.push({ index: mdtIdx++, line: storedLine });
      steps.push({
        line: trimmed, action: `Added to MDT[${mdtIdx - 1}]: ${storedLine}`,
        explanation: "Each line of the macro body is stored in the Macro Definition Table.",
        detail: `Formal parameters replaced with positional indicators (#0, #1, ...).`,
        mnt: [...mnt], mdt: [...mdt], ala: [...ala], insideMacro,
      });
    } else {
      steps.push({
        line: trimmed, action: "Passed to output (not inside macro definition)",
        explanation: "Lines outside macro definitions are part of the main program.",
        detail: `This line will be processed in Pass 2 for macro expansion.`,
        mnt: [...mnt], mdt: [...mdt], ala: [...ala], insideMacro,
      });
    }
  }

  return steps;
}

export function macroPass2Steps(source: string, pass1Steps: MacroPass1Step[]): MacroPass2Step[] {
  if (pass1Steps.length === 0) return [];
  const finalMNT = pass1Steps[pass1Steps.length - 1].mnt;
  const finalMDT = pass1Steps[pass1Steps.length - 1].mdt;
  const lines = source.split("\n").filter((l) => l.trim());
  const steps: MacroPass2Step[] = [];
  const expandedCode: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const parts = trimmed.split(/\s+/);

    // Skip macro definitions
    if (parts[0] === "MACRO") {
      // Skip until MEND
      continue;
    }

    const macroEntry = finalMNT.find((m) => m.name === parts[0]);
    if (macroEntry) {
      const actualParams = parts.slice(1).map((p) => p.replace(",", ""));
      const ala: ALAEntry[] = actualParams.map((p, i) => ({ index: i, param: p }));

      steps.push({
        line: trimmed, action: `Expanding macro '${macroEntry.name}'`,
        explanation: `Macro call detected. Looking up MNT → MDT index ${macroEntry.mdtIndex}.`,
        detail: `Actual parameters: ${actualParams.join(", ") || "none"}`,
        expandedCode: [...expandedCode], ala,
      });

      // Expand from MDT
      let mdtPtr = macroEntry.mdtIndex;
      while (mdtPtr < finalMDT.length && finalMDT[mdtPtr].line !== "MEND") {
        let expanded = finalMDT[mdtPtr].line;
        ala.forEach((a) => {
          expanded = expanded.replace(new RegExp(`#${a.index}`, "g"), a.param);
        });
        expandedCode.push(expanded);
        steps.push({
          line: finalMDT[mdtPtr].line, action: `MDT[${mdtPtr}] → ${expanded}`,
          explanation: `Replace positional parameters with actual values.`,
          detail: `#i replaced with actual parameter values.`,
          expandedCode: [...expandedCode], ala,
        });
        mdtPtr++;
      }
    } else if (!["MACRO", "MEND"].includes(parts[0]) && !finalMNT.some((m) => {
      // Check if we're inside a macro def body - skip those
      return false;
    })) {
      // Check if it's part of a macro def
      const inDef = pass1Steps.find((s) => s.line === trimmed && s.insideMacro);
      if (!inDef) {
        expandedCode.push(trimmed);
        steps.push({
          line: trimmed, action: "Copied to output (no expansion needed)",
          explanation: "This is a regular instruction, passed through unchanged.",
          detail: `Output code now has ${expandedCode.length} lines.`,
          expandedCode: [...expandedCode], ala: [],
        });
      }
    }
  }

  return steps;
}

export const MACRO_EXAMPLE = `MACRO
INCR &ARG1 &ARG2
ADD &ARG1 &ARG2
MOVER AREG &ARG1
MEND
MACRO
DECR &ARG1 &ARG2
SUB &ARG1 &ARG2
MOVER BREG &ARG2
MEND
START 100
INCR A B
DECR C D
STOP
A DS 1
B DS 1
C DS 1
D DS 1
END`;
