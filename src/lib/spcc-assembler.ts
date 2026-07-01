// Pass 1 & Pass 2 Assembler Algorithm Logic

export interface SymbolTableEntry {
  symbol: string;
  address: number;
}

export interface LiteralTableEntry {
  literal: string;
  address: number | null;
}

export interface PoolTableEntry {
  index: number;
}

export interface IntermediateCodeLine {
  lc: number;
  code: string;
}

export interface AssemblerPass1Step {
  line: string;
  lc: number;
  action: string;
  explanation: string;
  detail: string;
  symbolTable: SymbolTableEntry[];
  literalTable: LiteralTableEntry[];
  poolTable: PoolTableEntry[];
  intermediateCode: IntermediateCodeLine[];
}

export interface AssemblerPass2Step {
  intermediate: string;
  machineCode: string;
  explanation: string;
  detail: string;
  symbolTable: SymbolTableEntry[];
  literalTable: LiteralTableEntry[];
}

const MNEMONICS: Record<string, { opcode: string; size: number; type: string }> = {
  STOP: { opcode: "00", size: 1, type: "IS" },
  ADD: { opcode: "01", size: 1, type: "IS" },
  SUB: { opcode: "02", size: 1, type: "IS" },
  MULT: { opcode: "03", size: 1, type: "IS" },
  MOVER: { opcode: "04", size: 1, type: "IS" },
  MOVEM: { opcode: "05", size: 1, type: "IS" },
  COMP: { opcode: "06", size: 1, type: "IS" },
  BC: { opcode: "07", size: 1, type: "IS" },
  DIV: { opcode: "08", size: 1, type: "IS" },
  READ: { opcode: "09", size: 1, type: "IS" },
  PRINT: { opcode: "10", size: 1, type: "IS" },
  START: { opcode: "01", size: 0, type: "AD" },
  END: { opcode: "02", size: 0, type: "AD" },
  ORIGIN: { opcode: "03", size: 0, type: "AD" },
  EQU: { opcode: "04", size: 0, type: "AD" },
  LTORG: { opcode: "05", size: 0, type: "AD" },
  DC: { opcode: "01", size: 1, type: "DL" },
  DS: { opcode: "02", size: 1, type: "DL" },
};

const REGISTERS: Record<string, string> = {
  AREG: "1", BREG: "2", CREG: "3", DREG: "4",
};

function parseLine(line: string): { label: string; mnemonic: string; operands: string[] } {
  const trimmed = line.trim().replace(/,/g, " ").replace(/\s+/g, " ");
  const parts = trimmed.split(" ");
  let label = "", mnemonic = "", operands: string[] = [];

  if (parts.length === 0) return { label, mnemonic, operands };

  if (MNEMONICS[parts[0]]) {
    mnemonic = parts[0];
    operands = parts.slice(1);
  } else {
    label = parts[0];
    mnemonic = parts[1] || "";
    operands = parts.slice(2);
  }
  return { label, mnemonic, operands };
}

export function assemblerPass1Steps(sourceCode: string): AssemblerPass1Step[] {
  const lines = sourceCode.split("\n").filter((l) => l.trim());
  const steps: AssemblerPass1Step[] = [];
  let lc = 0;
  const symbolTable: SymbolTableEntry[] = [];
  const literalTable: LiteralTableEntry[] = [];
  const poolTable: PoolTableEntry[] = [{ index: 0 }];
  const intermediateCode: IntermediateCodeLine[] = [];

  for (const line of lines) {
    const { label, mnemonic, operands } = parseLine(line);
    const info = MNEMONICS[mnemonic];
    let action = "";
    let explanation = "";
    let detail = "";

    if (!info) {
      action = `Unknown mnemonic: ${mnemonic}`;
      explanation = `Skipping unrecognized instruction`;
      detail = `"${mnemonic}" is not in the opcode table.`;
      steps.push({ line, lc, action, explanation, detail, symbolTable: [...symbolTable], literalTable: [...literalTable], poolTable: [...poolTable], intermediateCode: [...intermediateCode] });
      continue;
    }

    if (label) {
      const existing = symbolTable.find((s) => s.symbol === label);
      if (existing) {
        existing.address = lc;
        action = `Updated symbol '${label}' address to ${lc}`;
      } else {
        symbolTable.push({ symbol: label, address: lc });
        action = `Added '${label}' to Symbol Table at address ${lc}`;
      }
    }

    if (mnemonic === "START") {
      lc = parseInt(operands[0] || "0");
      action += ` | LC initialized to ${lc}`;
      explanation = `START directive sets the Location Counter.`;
      detail = `LC = ${lc}. No machine code generated.`;
      intermediateCode.push({ lc: -1, code: `(AD, 01) (C, ${lc})` });
    } else if (mnemonic === "END") {
      // Assign addresses to unresolved literals
      for (const lit of literalTable) {
        if (lit.address === null) {
          lit.address = lc;
          lc++;
        }
      }
      action += ` | END directive, literals assigned`;
      explanation = `END marks program termination. Unresolved literals get addresses.`;
      detail = `All pending literals in the literal pool are assigned memory.`;
      intermediateCode.push({ lc: -1, code: `(AD, 02)` });
    } else if (mnemonic === "LTORG") {
      for (const lit of literalTable) {
        if (lit.address === null) {
          lit.address = lc;
          intermediateCode.push({ lc, code: `(DL, 01) (C, ${lit.literal.replace(/[=']/g, "")})` });
          lc++;
        }
      }
      poolTable.push({ index: literalTable.length });
      action += ` | LTORG: literals assigned addresses`;
      explanation = `LTORG processes all pending literals in the current pool.`;
      detail = `Each literal gets a memory location and LC advances.`;
    } else if (mnemonic === "ORIGIN") {
      const val = operands.join(" ");
      const sym = symbolTable.find((s) => val.includes(s.symbol));
      if (sym) {
        const expr = val.replace(sym.symbol, String(sym.address));
        try { lc = eval(expr); } catch { lc = sym.address; }
      } else {
        lc = parseInt(val) || lc;
      }
      action += ` | ORIGIN: LC set to ${lc}`;
      explanation = `ORIGIN changes the Location Counter.`;
      detail = `LC is now ${lc} based on expression "${operands.join(" ")}".`;
      intermediateCode.push({ lc: -1, code: `(AD, 03) (C, ${lc})` });
    } else if (mnemonic === "EQU") {
      const sym = symbolTable.find((s) => s.symbol === operands[0]);
      const existing = symbolTable.find((s) => s.symbol === label);
      if (existing && sym) existing.address = sym.address;
      action += ` | EQU: ${label} = ${operands[0]}`;
      explanation = `EQU assigns a symbol's value to another symbol.`;
      detail = `${label} now has the same address as ${operands[0]}.`;
    } else {
      // IS or DL
      let codeStr = `(${info.type}, ${info.opcode})`;
      for (const op of operands) {
        if (REGISTERS[op]) {
          codeStr += ` (RG, ${REGISTERS[op]})`;
        } else if (op.startsWith("=")) {
          const existing = literalTable.find((l) => l.literal === op);
          if (!existing) literalTable.push({ literal: op, address: null });
          const idx = literalTable.findIndex((l) => l.literal === op);
          codeStr += ` (L, ${idx})`;
        } else if (mnemonic === "DC") {
          codeStr += ` (C, ${op.replace(/[=']/g, "")})`;
        } else if (mnemonic === "DS") {
          codeStr += ` (C, ${op})`;
          const size = parseInt(op) || 1;
          action += ` | DS reserves ${size} word(s)`;
          intermediateCode.push({ lc, code: codeStr });
          explanation = `${mnemonic} is a ${info.type === "DL" ? "Declarative" : "Imperative"} statement.`;
          detail = `LC = ${lc}. Reserves ${size} memory location(s).`;
          steps.push({ line, lc, action, explanation, detail, symbolTable: [...symbolTable], literalTable: literalTable.map((l) => ({ ...l })), poolTable: [...poolTable], intermediateCode: [...intermediateCode] });
          lc += size;
          continue;
        } else {
          const sIdx = symbolTable.findIndex((s) => s.symbol === op);
          if (sIdx >= 0) {
            codeStr += ` (S, ${sIdx})`;
          } else {
            symbolTable.push({ symbol: op, address: -1 });
            codeStr += ` (S, ${symbolTable.length - 1})`;
          }
        }
      }
      intermediateCode.push({ lc, code: codeStr });
      explanation = `${mnemonic} is a ${info.type === "IS" ? "Imperative" : info.type === "DL" ? "Declarative" : "Assembler Directive"} statement.`;
      detail = `LC = ${lc}. Intermediate code: ${codeStr}`;
      lc += info.size || 1;
    }

    steps.push({
      line, lc, action: action || `Processed ${mnemonic}`, explanation, detail,
      symbolTable: [...symbolTable],
      literalTable: literalTable.map((l) => ({ ...l })),
      poolTable: [...poolTable],
      intermediateCode: [...intermediateCode],
    });
  }

  return steps;
}

export function assemblerPass2Steps(pass1Steps: AssemblerPass1Step[]): AssemblerPass2Step[] {
  if (pass1Steps.length === 0) return [];
  const finalST = pass1Steps[pass1Steps.length - 1].symbolTable;
  const finalLT = pass1Steps[pass1Steps.length - 1].literalTable;
  const steps: AssemblerPass2Step[] = [];
  const ic = pass1Steps[pass1Steps.length - 1].intermediateCode;

  for (const entry of ic) {
    const code = entry.code;
    let machineCode = "";
    let explanation = "";
    let detail = "";

    // Parse IC
    const tokens = code.match(/\([^)]+\)/g) || [];
    if (tokens.length === 0) continue;

    const [type, opcode] = tokens[0].replace(/[()]/g, "").split(",").map((s) => s.trim());

    if (type === "AD") {
      explanation = `Assembler directive — no machine code generated.`;
      detail = `Directives like START, END, ORIGIN are processed in Pass 1.`;
      machineCode = "—";
    } else if (type === "DL") {
      if (opcode === "01") {
        const val = tokens[1] ? tokens[1].replace(/[()]/g, "").split(",")[1]?.trim() : "0";
        machineCode = `00 0 ${val?.padStart(3, "0") || "000"}`;
        explanation = `DC generates constant value in memory.`;
        detail = `Value ${val} stored at LC ${entry.lc}.`;
      } else {
        machineCode = `00 0 000`;
        explanation = `DS reserves storage — initialized to 0.`;
        detail = `Reserved memory at LC ${entry.lc}.`;
      }
    } else if (type === "IS") {
      machineCode = opcode.padStart(2, "0");
      let regCode = "0";
      let memAddr = "000";

      for (let i = 1; i < tokens.length; i++) {
        const [t, v] = tokens[i].replace(/[()]/g, "").split(",").map((s) => s.trim());
        if (t === "RG") {
          regCode = v;
        } else if (t === "S") {
          const idx = parseInt(v);
          memAddr = String(finalST[idx]?.address ?? 0).padStart(3, "0");
        } else if (t === "L") {
          const idx = parseInt(v);
          memAddr = String(finalLT[idx]?.address ?? 0).padStart(3, "0");
        } else if (t === "C") {
          memAddr = v.padStart(3, "0");
        }
      }
      machineCode = `${machineCode} ${regCode} ${memAddr}`;
      explanation = `Imperative statement translated to machine code.`;
      detail = `Opcode=${opcode}, Register=${regCode}, Address=${memAddr}`;
    }

    steps.push({
      intermediate: `[${entry.lc >= 0 ? entry.lc : "—"}] ${code}`,
      machineCode,
      explanation,
      detail,
      symbolTable: [...finalST],
      literalTable: [...finalLT],
    });
  }

  return steps;
}

export const ASSEMBLER_EXAMPLE = `START 200
READ A
MOVER AREG ='5'
MOVEM AREG B
LOOP MOVER AREG A
MOVER BREG B
ADD AREG BREG
COMP AREG ='10'
BC LE LOOP
MOVEM AREG RESULT
PRINT RESULT
STOP
A DS 1
B DS 1
RESULT DS 1
END`;
