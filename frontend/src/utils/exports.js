import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { formatMoney, formatDate } from './format'

export function exportToExcel(filename, sheets) {
  const wb = XLSX.utils.book_new()
  for (const sheet of sheets) {
    const ws = XLSX.utils.json_to_sheet(sheet.rows.map((r) => {
      const obj = {}
      sheet.columns.forEach((c) => { obj[c.header] = c.format ? c.format(r) : r[c.key] })
      return obj
    }))
    XLSX.utils.book_append_sheet(wb, ws, sheet.name.slice(0, 31))
  }
  XLSX.writeFile(wb, filename)
}

export function exportToPDF(title, columns, rows, opts = {}) {
  const doc = new jsPDF({ orientation: opts.orientation || 'portrait' })
  doc.setFontSize(16)
  doc.text(title, 14, 18)
  doc.setFontSize(10)
  doc.setTextColor(100)
  doc.text(`Generado: ${new Date().toLocaleString('es-SV')}`, 14, 25)
  if (opts.subtitle) doc.text(opts.subtitle, 14, 30)
  autoTable(doc, {
    startY: opts.subtitle ? 35 : 30,
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => c.format ? c.format(r) : (r[c.key] ?? ''))),
    styles: { fontSize: 9 },
    headStyles: { fillColor: [37, 99, 235] },
  })
  doc.save(`${title.replace(/\s+/g, '_')}.pdf`)
}

export const fmtMoney = (r, k) => formatMoney(r[k])
export const fmtDate = (r, k) => formatDate(r[k])
