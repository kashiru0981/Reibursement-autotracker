echo "# Reibursement-autotracker" >> README.md
git init
git add README.md
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/kashiru0981/Reibursement-autotracker.git
git push -u origin mainconst CATEGORIES = [
  "FOOD/MEALS",
  "GIFTS/GROCERIES",
  "TRANSPO",
  "FUEL, REP",
  "MEDICAL",
  "BOOK/OFF",
  "CONSTRUCTIONS MATS",
  "MISCELLANEOUS",
];

const CATEGORY_KEYWORDS = {
  "FOOD/MEALS": [
    "food", "meal", "breakfast", "lunch", "dinner", "snack", "coffee", "cafe", "restaurant",
    "pizza", "burger", "chicken", "jollibee", "mcdonald", "starbucks", "kfc", "milk tea",
  ],
  "GIFTS/GROCERIES": [
    "grocery", "groceries", "supermarket", "market", "gift", "fruits", "vegetable", "rice",
    "meat", "snr", "landers", "sm hypermarket", "waltermart",
  ],
  "TRANSPO": [
    "grab", "taxi", "bus", "jeep", "jeepney", "tricycle", "parking", "toll", "lrt", "mrt",
    "fare", "transport", "ride", "airfare",
  ],
  "FUEL, REP": [
    "fuel", "gas", "diesel", "petrol", "petron", "shell", "caltex", "repair", "parts",
    "change oil", "vulcanizing", "car wash", "maintenance",
  ],
  "MEDICAL": [
    "medicine", "medical", "hospital", "clinic", "laboratory", "lab", "pharmacy", "drugstore",
    "mercury drug", "watsons", "dental",
  ],
  "BOOK/OFF": [
    "office", "book", "books", "notebook", "paper", "bond paper", "printer", "ink",
    "pen", "stapler", "folder", "supplies",
  ],
  "CONSTRUCTIONS MATS": [
    "construction", "cement", "hardware", "paint", "lumber", "tile", "tiles", "nails",
    "screw", "steel", "hollow block", "sand", "gravel",
  ],
};

const currency = new Intl.NumberFormat("en-PH", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const state = {
  receipts: [],
};

const elements = {
  reportTitle: document.querySelector("#report-title"),
  reportMonth: document.querySelector("#report-month"),
  reportYear: document.querySelector("#report-year"),
  employeeName: document.querySelector("#employee-name"),
  employeeId: document.querySelector("#employee-id"),
  templateUpload: document.querySelector("#template-upload"),
  templateFeedback: document.querySelector("#template-feedback"),
  sortOrder: document.querySelector("#sort-order"),
  receiptForm: document.querySelector("#receipt-form"),
  receiptDay: document.querySelector("#receipt-day"),
  receiptDescription: document.querySelector("#receipt-description"),
  receiptAmount: document.querySelector("#receipt-amount"),
  receiptCategory: document.querySelector("#receipt-category"),
  receiptNotes: document.querySelector("#receipt-notes"),
  receiptRows: document.querySelector("#receipt-rows"),
  summaryCards: document.querySelector("#summary-cards"),
  grandTotal: document.querySelector("#grand-total"),
  reportOutput: document.querySelector("#report-output"),
  rowsOutput: document.querySelector("#rows-output"),
  grandTotalOutput: document.querySelector("#grand-total-output"),
  bulkInput: document.querySelector("#bulk-input"),
  bulkFeedback: document.querySelector("#bulk-feedback"),
};

function init() {
  fillCategorySelect();
  syncReportTitle();
  bindEvents();
  render();
}

function fillCategorySelect() {
  for (const category of CATEGORIES) {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    elements.receiptCategory.append(option);
  }
}

function bindEvents() {
  elements.receiptForm.addEventListener("submit", handleAddReceipt);
  elements.templateUpload.addEventListener("change", handleTemplateUpload);
  elements.sortOrder.addEventListener("change", render);
  elements.reportMonth.addEventListener("change", handleReportPeriodChange);
  elements.reportYear.addEventListener("input", handleReportPeriodChange);
  elements.employeeName.addEventListener("input", render);
  elements.employeeId.addEventListener("input", render);

  document.querySelector("#clear-all").addEventListener("click", () => {
    state.receipts = [];
    render();
  });

  document.querySelector("#import-bulk").addEventListener("click", handleBulkImport);
  document.querySelector("#copy-report").addEventListener("click", () => {
    copyText(elements.reportOutput.value);
  });
  document.querySelector("#copy-rows").addEventListener("click", () => {
    copyText(elements.rowsOutput.value);
  });
  document.querySelector("#download-rows").addEventListener("click", downloadRows);
}

function handleAddReceipt(event) {
  event.preventDefault();

  const day = Number(elements.receiptDay.value);
  const description = elements.receiptDescription.value.trim();
  const amount = Number(elements.receiptAmount.value);
  const selectedCategory = elements.receiptCategory.value;
  const notes = elements.receiptNotes.value.trim();
  const date = buildDateFromDay(day);

  if (!date || !Number.isFinite(amount) || amount <= 0) {
    return;
  }

  const category = selectedCategory === "auto" ? detectCategory(description, notes) : selectedCategory;

  state.receipts.push({
    id: crypto.randomUUID(),
    date,
    description,
    amount,
    category,
    notes,
  });

  elements.receiptForm.reset();
  elements.receiptCategory.value = "auto";
  render();
}

function handleBulkImport() {
  const raw = elements.bulkInput.value.trim();
  if (!raw) {
    setBulkFeedback("Paste at least one line first.", "error");
    return;
  }

  const lines = raw.split(/\n+/);
  const imported = [];
  const rejected = [];

  for (const [index, line] of lines.entries()) {
    const parts = line.split(",").map((part) => part.trim());
    if (parts.length < 2) {
      rejected.push(index + 1);
      continue;
    }

    const day = Number(parts[0]);
    const hasDescription = parts.length >= 3;
    const description = hasDescription ? parts.slice(1, -1).join(", ") : "";
    const amountText = parts[parts.length - 1];
    const amount = Number(amountText.replace(/[^0-9.-]/g, ""));
    const date = buildDateFromDay(day);
    if (!date || !Number.isFinite(amount) || amount <= 0) {
      rejected.push(index + 1);
      continue;
    }

    imported.push({
      id: crypto.randomUUID(),
      date,
      description,
      amount,
      category: detectCategory(description, ""),
      notes: "",
    });
  }

  state.receipts.push(...imported);
  elements.bulkInput.value = "";
  render();

  if (rejected.length) {
    setBulkFeedback(
      `Imported ${imported.length} line(s). Skipped line(s): ${rejected.join(", ")}.`,
      "error",
    );
    return;
  }

  setBulkFeedback(`Imported ${imported.length} line(s).`, "ok");
}

function handleReportPeriodChange() {
  syncReportTitle();
  render();
}

async function handleTemplateUpload(event) {
  const file = event.target.files?.[0];
  if (!file) {
    return;
  }

  if (!file.name.toLowerCase().endsWith(".xlsx")) {
    setTemplateFeedback("Use an .xlsx file. Legacy .xls is not supported in this static app.", "error");
    event.target.value = "";
    return;
  }

  try {
    const imported = await importTemplateWorkbook(file);
    if (imported.reportMonth) {
      elements.reportMonth.value = String(imported.reportMonth);
    }
    if (imported.reportYear) {
      elements.reportYear.value = String(imported.reportYear);
    }
    syncReportTitle();
    elements.employeeName.value = imported.employeeName || elements.employeeName.value;
    elements.employeeId.value = imported.employeeId || "";
    state.receipts = imported.receipts;
    render();
    setTemplateFeedback(`Imported ${imported.receipts.length} receipt row(s) from ${file.name}.`, "ok");
  } catch (error) {
    setTemplateFeedback(error.message || "Unable to read that Excel file.", "error");
  }

  event.target.value = "";
}

function setBulkFeedback(message, type) {
  elements.bulkFeedback.textContent = message;
  elements.bulkFeedback.className = `feedback ${type}`;
}

function setTemplateFeedback(message, type) {
  elements.templateFeedback.textContent = message;
  elements.templateFeedback.className = `feedback ${type}`;
}

function detectCategory(description, notes) {
  const haystack = `${description} ${notes}`.toLowerCase();

  for (const category of CATEGORIES) {
    const keywords = CATEGORY_KEYWORDS[category] || [];
    if (keywords.some((keyword) => haystack.includes(keyword))) {
      return category;
    }
  }

  return "MISCELLANEOUS";
}

function getSortedReceipts() {
  const order = elements.sortOrder.value;
  return [...state.receipts].sort((left, right) => {
    const dateCompare = left.date.localeCompare(right.date);
    if (dateCompare !== 0) {
      return order === "asc" ? dateCompare : -dateCompare;
    }
    return left.description.localeCompare(right.description);
  });
}

function render() {
  const receipts = getSortedReceipts();
  renderReceiptTable(receipts);
  renderSummary(receipts);
  renderOutputs(receipts);
}

function renderReceiptTable(receipts) {
  elements.receiptRows.innerHTML = "";

  if (!receipts.length) {
    elements.receiptRows.innerHTML = '<tr class="empty-row"><td colspan="5">No receipts added yet.</td></tr>';
    return;
  }

  for (const receipt of receipts) {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${formatDate(receipt.date)}</td>
      <td>
        ${escapeHtml(receipt.description || "-")}
        ${receipt.notes ? `<span class="row-meta">${escapeHtml(receipt.notes)}</span>` : ""}
      </td>
      <td>${receipt.category}</td>
      <td>${currency.format(receipt.amount)}</td>
      <td><button class="ghost" data-delete="${receipt.id}">Delete</button></td>
    `;
    elements.receiptRows.append(row);
  }

  elements.receiptRows.querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => {
      state.receipts = state.receipts.filter((receipt) => receipt.id !== button.dataset.delete);
      render();
    });
  });
}

function syncReportTitle() {
  const monthName = MONTH_NAMES[Number(elements.reportMonth.value) - 1] || "March";
  const year = String(elements.reportYear.value || "").trim();
  const suffix = year ? `${monthName} ${year}` : monthName;
  elements.reportTitle.value = `Reimbursable Allowance for the Month of ${suffix}`;
}

function renderSummary(receipts) {
  const totals = getCategoryTotals(receipts);
  elements.summaryCards.innerHTML = "";

  for (const category of CATEGORIES) {
    const card = document.createElement("article");
    card.className = "summary-card";
    card.innerHTML = `<span>${category}</span><strong>${currency.format(totals[category])}</strong>`;
    elements.summaryCards.append(card);
  }

  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0);
  elements.grandTotal.textContent = currency.format(grandTotal);
}

function renderOutputs(receipts) {
  const totals = getCategoryTotals(receipts);
  const rowsText = buildRowsText(receipts);
  const fullReport = buildFullReport(receipts, totals, rowsText);
  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0);

  elements.rowsOutput.value = rowsText;
  elements.reportOutput.value = fullReport;
  elements.grandTotalOutput.value = `GRAND TOTAL\t${formatExportAmount(grandTotal)}`;
}

function getCategoryTotals(receipts) {
  const totals = Object.fromEntries(CATEGORIES.map((category) => [category, 0]));
  for (const receipt of receipts) {
    totals[receipt.category] += receipt.amount;
  }
  return totals;
}

function buildRowsText(receipts) {
  const header = ["DATE", ...CATEGORIES].join("\t");
  const body = receipts.map((receipt) => {
    const amountCells = CATEGORIES.map((category) => category === receipt.category ? formatExportAmount(receipt.amount) : "");
    return [formatDate(receipt.date), ...amountCells].join("\t");
  });
  const totals = getCategoryTotals(receipts);
  const totalRow = ["TOTAL", ...CATEGORIES.map((category) => formatExportAmount(totals[category]))].join("\t");
  return [header, ...body, totalRow].join("\n");
}

function buildFullReport(receipts, totals, rowsText) {
  const lines = [];
  const grandTotal = Object.values(totals).reduce((sum, value) => sum + value, 0);

  lines.push(`Name:\t${elements.employeeName.value.trim() || "-"}`);
  lines.push(`ID No.:\t${elements.employeeId.value.trim() || "-"}`);
  lines.push(`${elements.reportTitle.value.trim() || "Reimbursable Allowance"}`);
  lines.push("");
  lines.push(rowsText);
  lines.push("");
  lines.push(`GRAND TOTAL\t${formatExportAmount(grandTotal)}`);

  if (receipts.length) {
    lines.push("");
    lines.push("Receipt Notes:");
    for (const receipt of receipts) {
      lines.push(`- ${formatDate(receipt.date)} | ${receipt.description || "-"} | ${receipt.category} | ${formatAmount(receipt.amount)}`);
    }
  }

  return lines.join("\n");
}

function formatAmount(value) {
  return value.toFixed(2);
}

function formatExportAmount(value) {
  if (!Number.isFinite(value)) {
    return "";
  }

  if (Number.isInteger(value)) {
    return String(value);
  }

  return value.toFixed(2);
}

function formatDate(rawDate) {
  const [year, month, day] = rawDate.split("-");
  if (!year || !month || !day) {
    return rawDate;
  }
  return `${month}/${day}/${year}`;
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function copyText(text) {
  if (!text.trim()) {
    return;
  }

  await navigator.clipboard.writeText(text);
}

function downloadRows() {
  if (!elements.rowsOutput.value.trim()) {
    return;
  }

  const grandTotalLine = elements.grandTotalOutput.value.trim();
  const fileContent = grandTotalLine
    ? `${elements.rowsOutput.value}\n\n${grandTotalLine}`
    : elements.rowsOutput.value;
  const blob = new Blob([fileContent], { type: "text/tab-separated-values;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "reimbursement-rows.tsv";
  link.click();
  URL.revokeObjectURL(link.href);
}

async function importTemplateWorkbook(file) {
  const buffer = await file.arrayBuffer();
  const entries = await readZipEntries(buffer);
  const workbookPath = "xl/workbook.xml";
  const workbookRelsPath = "xl/_rels/workbook.xml.rels";
  const sharedStringsPath = "xl/sharedStrings.xml";

  if (!entries.has(workbookPath)) {
    throw new Error("This file does not look like an .xlsx workbook.");
  }

  const sharedStrings = entries.has(sharedStringsPath)
    ? parseSharedStrings(entries.get(sharedStringsPath))
    : [];
  const sheetPath = resolveFirstSheetPath(entries.get(workbookPath), entries.get(workbookRelsPath));

  if (!entries.has(sheetPath)) {
    throw new Error("Could not find the first worksheet in this workbook.");
  }

  const cells = parseWorksheet(entries.get(sheetPath), sharedStrings);
  const imported = extractTemplateData(cells);

  if (!imported.receipts.length) {
    throw new Error("No receipt rows were found in the uploaded template.");
  }

  return imported;
}

async function readZipEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);
  const eocdOffset = findEndOfCentralDirectory(bytes, view);

  if (eocdOffset === -1) {
    throw new Error("Invalid .xlsx file.");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const centralDirectoryOffset = view.getUint32(eocdOffset + 16, true);
  const entries = new Map();
  let cursor = centralDirectoryOffset;

  for (let index = 0; index < totalEntries; index += 1) {
    if (view.getUint32(cursor, true) !== 0x02014b50) {
      throw new Error("Invalid ZIP central directory.");
    }

    const compression = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const fileNameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localHeaderOffset = view.getUint32(cursor + 42, true);
    const fileName = decodeBytes(bytes.slice(cursor + 46, cursor + 46 + fileNameLength));

    const localFileNameLength = view.getUint16(localHeaderOffset + 26, true);
    const localExtraLength = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + localFileNameLength + localExtraLength;
    const compressed = bytes.slice(dataStart, dataStart + compressedSize);
    const content = await decompressZipEntry(compression, compressed);

    entries.set(fileName, content);
    cursor += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function findEndOfCentralDirectory(bytes, view) {
  for (let offset = bytes.length - 22; offset >= 0; offset -= 1) {
    if (view.getUint32(offset, true) === 0x06054b50) {
      return offset;
    }
  }
  return -1;
}

async function decompressZipEntry(compression, bytes) {
  if (compression === 0) {
    return decodeBytes(bytes);
  }

  if (compression !== 8) {
    throw new Error(`Unsupported ZIP compression method: ${compression}`);
  }

  if (typeof DecompressionStream === "undefined") {
    throw new Error("This browser cannot read .xlsx uploads. Try Chrome, Edge, or a current Safari.");
  }

  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const decompressed = await new Response(stream).arrayBuffer();
  return decodeBytes(new Uint8Array(decompressed));
}

function decodeBytes(bytes) {
  return new TextDecoder("utf-8").decode(bytes);
}

function resolveFirstSheetPath(workbookXml, relsXml) {
  const workbookDoc = new DOMParser().parseFromString(workbookXml, "application/xml");
  const relsDoc = new DOMParser().parseFromString(relsXml, "application/xml");
  const firstSheet = workbookDoc.getElementsByTagName("sheet")[0];

  if (!firstSheet) {
    throw new Error("No worksheet found in workbook.");
  }

  const relationshipId = firstSheet.getAttribute("r:id");
  const relationships = Array.from(relsDoc.getElementsByTagName("Relationship"));
  const match = relationships.find((item) => item.getAttribute("Id") === relationshipId);

  if (!match) {
    throw new Error("Workbook relationships are incomplete.");
  }

  const target = match.getAttribute("Target") || "";
  return target.startsWith("xl/") ? target : `xl/${target.replace(/^\/+/, "")}`;
}

function parseSharedStrings(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const items = Array.from(doc.getElementsByTagName("si"));
  return items.map((item) => Array.from(item.getElementsByTagName("t")).map((node) => node.textContent || "").join(""));
}

function parseWorksheet(xml, sharedStrings) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const cells = new Map();
  const nodes = Array.from(doc.getElementsByTagName("c"));

  for (const node of nodes) {
    const ref = node.getAttribute("r");
    if (!ref) {
      continue;
    }

    const type = node.getAttribute("t");
    const valueNode = node.getElementsByTagName("v")[0];
    const inlineNode = node.getElementsByTagName("t")[0];
    let value = "";

    if (type === "s" && valueNode) {
      value = sharedStrings[Number(valueNode.textContent)] || "";
    } else if (type === "inlineStr" && inlineNode) {
      value = inlineNode.textContent || "";
    } else if (valueNode) {
      value = valueNode.textContent || "";
    }

    cells.set(ref, value);
  }

  return cells;
}

function extractTemplateData(cells) {
  const parsedPeriod = parseReportPeriod(String(cells.get("C6") || "").trim());
  const imported = {
    employeeName: String(cells.get("D2") || "").trim(),
    employeeId: normalizeEmployeeId(cells.get("D4")),
    reportTitle: String(cells.get("C6") || "").trim(),
    reportMonth: parsedPeriod.month,
    reportYear: parsedPeriod.year,
    receipts: [],
  };

  for (let row = 9; row <= 500; row += 1) {
    const marker = String(cells.get(`C${row}`) || "").trim().toUpperCase();
    if (marker === "TOTAL" || marker === "GRAND TOTAL") {
      break;
    }

    const rawDate = cells.get(`C${row}`);
    if (!rawDate) {
      continue;
    }

    let matchedCategory = "";
    let matchedAmount = 0;

    for (let index = 0; index < CATEGORIES.length; index += 1) {
      const column = String.fromCharCode("D".charCodeAt(0) + index);
      const rawAmount = cells.get(`${column}${row}`);
      const amount = Number.parseFloat(String(rawAmount || "").replace(/,/g, ""));
      if (Number.isFinite(amount) && amount > 0) {
        matchedCategory = CATEGORIES[index];
        matchedAmount = amount;
        break;
      }
    }

    if (!matchedCategory) {
      continue;
    }

    const normalizedDate = normalizeTemplateDate(rawDate);
    if (!normalizedDate) {
      continue;
    }

    imported.receipts.push({
      id: crypto.randomUUID(),
      date: normalizedDate,
      description: "",
      amount: matchedAmount,
      category: matchedCategory,
      notes: "Imported from uploaded template",
    });
  }

  return imported;
}

function normalizeEmployeeId(rawValue) {
  if (rawValue === undefined || rawValue === null || rawValue === "") {
    return "";
  }

  const numericValue = Number(rawValue);
  if (Number.isFinite(numericValue)) {
    return String(Math.trunc(numericValue));
  }

  return String(rawValue).trim();
}

function normalizeTemplateDate(rawValue) {
  const trimmed = String(rawValue).trim();
  if (!trimmed) {
    return "";
  }

  const numericValue = Number(trimmed);
  if (Number.isFinite(numericValue)) {
    const utcDays = Math.round(numericValue - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }
  }

  const directDate = new Date(trimmed);
  if (!Number.isNaN(directDate.getTime())) {
    return directDate.toISOString().slice(0, 10);
  }

  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, month, day, year] = slashMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return "";
}

function buildDateFromDay(dayValue) {
  if (!Number.isInteger(dayValue)) {
    return "";
  }

  const year = Number(elements.reportYear.value);
  const month = Number(elements.reportMonth.value);
  if (!Number.isInteger(year) || !Number.isInteger(month)) {
    return "";
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  if (dayValue < 1 || dayValue > daysInMonth) {
    return "";
  }

  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(dayValue).padStart(2, "0")}`;
}

function parseReportPeriod(title) {
  const match = title.match(/month of\s+([A-Za-z]+)(?:\s+(\d{4}))?/i);
  if (!match) {
    return { month: null, year: null };
  }

  const monthIndex = MONTH_NAMES.findIndex((month) => month.toLowerCase() === match[1].toLowerCase());
  return {
    month: monthIndex >= 0 ? monthIndex + 1 : null,
    year: match[2] ? Number(match[2]) : null,
  };
}

init();
