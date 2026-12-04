import * as XLSX from "xlsx";

self.onmessage = async ({ data: file }) => {
  try {
    const workbook = XLSX.read(await file.arrayBuffer(), { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    self.postMessage({
      rows: sheet ? XLSX.utils.sheet_to_json(sheet, { header: 1, defval: "" }) : [],
    });
  } catch {
    self.postMessage({ error: "File Excel gagal dibaca." });
  }
};
