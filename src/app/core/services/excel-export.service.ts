import { Injectable } from '@angular/core';
import type * as XLSXType from 'xlsx';

export interface SheetData {
  name: string;
  rows: Record<string, unknown>[];
}

@Injectable({ providedIn: 'root' })
export class ExcelExportService {

  async exportMultiSheet(fileName: string, sheets: SheetData[]): Promise<void> {
    const validSheets = sheets.filter(s => s.rows && s.rows.length > 0);
    if (validSheets.length === 0) return;

    const XLSX = await import('xlsx');
    const wb = XLSX.utils.book_new();
    validSheets.forEach(s => {
      const ws = XLSX.utils.json_to_sheet(s.rows);
      this.autoWidth(ws, s.rows);
      XLSX.utils.book_append_sheet(wb, ws, this.truncateSheetName(s.name));
    });
    if (wb.SheetNames.length === 0) return;
    XLSX.writeFile(wb, `${fileName}.xlsx`);
  }

  exportSingleSheet(fileName: string, sheetName: string, rows: Record<string, unknown>[]): Promise<void> {
    return this.exportMultiSheet(fileName, [{ name: sheetName, rows }]);
  }

  private autoWidth(ws: XLSXType.WorkSheet, rows: Record<string, unknown>[]) {
    if (rows.length === 0) return;
    const keys = Object.keys(rows[0]);
    const colWidths = keys.map(k => {
      let max = k.length;
      rows.forEach(r => {
        const v = r[k];
        const len = v != null ? String(v).length : 0;
        if (len > max) max = len;
      });
      return { wch: Math.min(max + 2, 50) };
    });
    ws['!cols'] = colWidths;
  }

  private truncateSheetName(name: string): string {
    return name.substring(0, 31).replace(/[\\\/\?\*\[\]]/g, '');
  }
}
