import * as XLSX from 'xlsx';

/** 读取 Excel 第一个工作表为对象数组（表头作为 key） */
export async function readExcelRows(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  if (!sheet) return [];
  return XLSX.utils.sheet_to_json(sheet, { defval: '', raw: false });
}

/** 按候选表头名取值（支持完全匹配与包含匹配） */
export function pickCell(row, keys) {
  for (const key of keys) {
    const value = String(row[key] ?? '').trim();
    if (value) return value;
  }
  for (const rowKey of Object.keys(row)) {
    for (const key of keys) {
      if (rowKey.includes(key)) {
        const value = String(row[rowKey] ?? '').trim();
        if (value) return value;
      }
    }
  }
  return '';
}

/** 下载导入模板（表头 + 一行示例） */
export function downloadExcelTemplate(filename, headers, sampleRow = []) {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  sheet['!cols'] = headers.map(() => ({ wch: 16 }));
  XLSX.utils.book_append_sheet(workbook, sheet, '导入模板');
  XLSX.writeFile(workbook, filename);
}
