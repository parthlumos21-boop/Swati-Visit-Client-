import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export const dynamic = "force-dynamic";

export interface ExtractedQuotationItem {
  sr_no: string;
  description: string;
  qty: number;
  unit_rate: number;
  total_amount: number;
}

function parseNum(val: unknown): number {
  if (typeof val === "number") return Number.isFinite(val) ? val : 0;
  const cleaned = String(val ?? "")
    .replace(/[₹,\s]/g, "")
    .replace(/\/-$/g, "")
    .trim();
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : 0;
}

function isSummaryRow(text: string): boolean {
  const upper = text.trim().toUpperCase();
  return (
    upper.startsWith("TOTAL PANEL") ||
    upper.startsWith("TOTAL PRICE") ||
    upper.startsWith("SUB TOTAL") ||
    upper.startsWith("SUBTOTAL") ||
    upper.startsWith("GRAND TOTAL") ||
    upper.startsWith("AMOUNT IN WORDS") ||
    /^TOTAL\b/.test(upper)
  );
}

function extractFromExcelBuffer(buffer: Buffer): ExtractedQuotationItem[] {
  const workbook = XLSX.read(buffer, { type: "buffer" });
  const items: ExtractedQuotationItem[] = [];

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    if (!sheet) continue;
    const rows = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
      header: 1,
      defval: "",
    });
    if (!rows || rows.length === 0) continue;

    let headerRowIdx = -1;
    let srCol = -1;
    let descCol = -1;
    let qtyCol = -1;
    let rateCol = -1;
    let amtCol = -1;

    for (let r = 0; r < Math.min(rows.length, 40); r++) {
      const row = rows[r] || [];
      const cells = row.map((c) => String(c ?? "").trim());
      const findIdx = (re: RegExp) => cells.findIndex((c) => re.test(c));

      const dIdx = findIdx(/description|particulars|item\s*name|product|panel\s*details|details/i);
      const qIdx = findIdx(/total\s*qty|qty|quantity/i);
      const rIdx = findIdx(/unit\s*rate|rate|unit\s*price/i);
      const aIdx = findIdx(/total\s*amount|amount|total\s*price|^total$/i);
      const sIdx = findIdx(/sr\.?\s*no|s\.?\s*no|sl\.?\s*no|item\s*no|^sr$|^#$/i);

      if (dIdx !== -1 && (qIdx !== -1 || rIdx !== -1 || aIdx !== -1)) {
        headerRowIdx = r;
        srCol = sIdx;
        descCol = dIdx;
        qtyCol = qIdx;
        rateCol = rIdx;
        amtCol = aIdx;
        break;
      }
    }

    if (headerRowIdx === -1) {
      // Fallback: treat first non-empty row as header or scan positional columns
      for (let r = 0; r < rows.length; r++) {
        const row = (rows[r] || []).map((c) => String(c ?? "").trim());
        const nonEmpty = row.filter(Boolean);
        if (nonEmpty.length < 3) continue;
        const joined = nonEmpty.join(" ");
        if (isSummaryRow(joined)) break;
        const maybeDesc = row[1] || row[0];
        if (!maybeDesc || /^(sr\.?\s*no|description|particulars)/i.test(maybeDesc)) continue;
        const qty = parseNum(row[2]);
        const rate = parseNum(row[3]);
        const amt = parseNum(row[4]) || Number((qty * rate).toFixed(2));
        if (qty > 0 || rate > 0 || amt > 0) {
          items.push({
            sr_no: row[0] || String(items.length + 1),
            description: maybeDesc,
            qty: qty || 1,
            unit_rate: rate,
            total_amount: amt,
          });
        }
      }
      if (items.length > 0) break;
      continue;
    }

    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const rowStrings = row.map((c) => String(c ?? "").trim());
      const joined = rowStrings.filter(Boolean).join(" ");
      if (!joined) continue;
      if (isSummaryRow(joined)) break;

      const desc = descCol >= 0 ? rowStrings[descCol] : "";
      const sr = srCol >= 0 ? rowStrings[srCol] : "";
      const qty = qtyCol >= 0 ? parseNum(row[qtyCol]) : 0;
      const rate = rateCol >= 0 ? parseNum(row[rateCol]) : 0;
      const amt = amtCol >= 0 ? parseNum(row[amtCol]) : 0;

      if (!desc && qty === 0 && rate === 0 && amt === 0) continue;
      if (!desc && items.length > 0) continue;

      const finalQty = qty > 0 ? qty : rate > 0 && amt > 0 ? Number((amt / rate).toFixed(2)) : 1;
      const finalAmt = amt > 0 ? amt : Number((finalQty * rate).toFixed(2));

      items.push({
        sr_no: sr || String(items.length + 1),
        description: desc,
        qty: finalQty,
        unit_rate: rate,
        total_amount: finalAmt,
      });
    }

    if (items.length > 0) break;
  }

  return items;
}

function parseItemsFromRawText(rawText: string): ExtractedQuotationItem[] {
  const lines = rawText
    .split(/\r?\n/)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const items: ExtractedQuotationItem[] = [];
  let inTable = false;
  let currentBlock: { sr_no: string; lines: string[] } | null = null;

  const flushBlock = () => {
    if (!currentBlock) return;
    const fullText = currentBlock.lines.join(" ").trim();
    if (!fullText || isSummaryRow(fullText)) {
      currentBlock = null;
      return;
    }

    // Match trailing 3 numbers: <qty> <unit_rate> <total_amount>
    const threeNums =
      /^(.*?)\s+(\d+(?:\.\d+)?)\s+(?:Nos\.?|Sets?|Lot|Pcs\.?|Units?|Mtrs?|Kg)?\s*[₹Rs.\s]*([\d,]+(?:\.\d{1,2})?)\s+[₹Rs.\s]*([\d,]+(?:\.\d{1,2})?)\s*$/i.exec(
        fullText
      );
    if (threeNums) {
      const desc = threeNums[1].trim();
      const qty = parseNum(threeNums[2]);
      const rate = parseNum(threeNums[3]);
      const amt = parseNum(threeNums[4]) || Number((qty * rate).toFixed(2));
      if (desc && (qty > 0 || rate > 0 || amt > 0)) {
        items.push({
          sr_no: currentBlock.sr_no,
          description: desc,
          qty: qty || 1,
          unit_rate: rate,
          total_amount: amt,
        });
      }
      currentBlock = null;
      return;
    }

    // Match trailing 2 numbers: <qty> <total_amount> or <rate> <amount>
    const twoNums =
      /^(.*?)\s+(\d+(?:\.\d+)?)\s+[₹Rs.\s]*([\d,]+(?:\.\d{1,2})?)\s*$/i.exec(
        fullText
      );
    if (twoNums) {
      const desc = twoNums[1].trim();
      const n1 = parseNum(twoNums[2]);
      const n2 = parseNum(twoNums[3]);
      if (desc && (n1 > 0 || n2 > 0)) {
        const rate = n1 > 0 ? Number((n2 / n1).toFixed(2)) : n2;
        items.push({
          sr_no: currentBlock.sr_no,
          description: desc,
          qty: n1 || 1,
          unit_rate: rate,
          total_amount: n2,
        });
      }
    }

    currentBlock = null;
  };

  for (const line of lines) {
    if (
      /sr\.?\s*no/i.test(line) &&
      (/description|particulars/i.test(line) || /qty|rate|amount/i.test(line))
    ) {
      inTable = true;
      continue;
    }
    if (isSummaryRow(line)) {
      flushBlock();
      if (items.length > 0) break;
      continue;
    }

    const startMatch = /^(\d{1,3})[.)\s]+(.+)$/.exec(line);
    if (startMatch && (inTable || /\d[\d,]*(?:\.\d{1,2})?\s*$/.test(line))) {
      flushBlock();
      currentBlock = { sr_no: startMatch[1], lines: [startMatch[2].trim()] };
      inTable = true;
    } else if (currentBlock) {
      currentBlock.lines.push(line);
    }
  }
  flushBlock();

  return items;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, error: "No quotation file provided." },
        { status: 400 }
      );
    }

    const fileName = file.name || "quotation";
    const ext = fileName.split(".").pop()?.toLowerCase() || "";
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let items: ExtractedQuotationItem[] = [];
    let fileType = ext.toUpperCase() || "FILE";

    if (ext === "xlsx" || ext === "xls" || ext === "csv") {
      fileType = ext === "csv" ? "CSV" : "EXCEL";
      items = extractFromExcelBuffer(buffer);
    } else if (ext === "pdf") {
      fileType = "PDF";
      const pdfParseModule = await import("pdf-parse");
      const pdfParse =
        (pdfParseModule as unknown as { default?: (b: Buffer) => Promise<{ text?: string }> })
          .default ||
        (pdfParseModule as unknown as (b: Buffer) => Promise<{ text?: string }>);
      const parsed = await pdfParse(buffer);
      items = parseItemsFromRawText(parsed?.text || "");
    } else if (ext === "jpg" || ext === "jpeg" || ext === "png") {
      fileType = "IMAGE";
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      try {
        const result = await worker.recognize(buffer);
        items = parseItemsFromRawText(result?.data?.text || "");
      } finally {
        await worker.terminate();
      }
    } else {
      return NextResponse.json(
        {
          success: false,
          error: "Unsupported file format. Please upload PDF, Excel (XLS/XLSX/CSV), or Image (JPG/JPEG/PNG).",
        },
        { status: 400 }
      );
    }

    const totalQuantity = Number(
      items.reduce((sum, it) => sum + (Number(it.qty) || 0), 0).toFixed(2)
    );
    const totalPrice = Number(
      items.reduce((sum, it) => sum + (Number(it.total_amount) || 0), 0).toFixed(2)
    );

    return NextResponse.json({
      success: true,
      fileName,
      fileType,
      items,
      totalQuantity,
      totalPrice,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to extract quotation items.";
    console.error("Quotation extraction error:", error);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
