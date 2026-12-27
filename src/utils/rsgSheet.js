import { parseCSVLine } from './csv'

const SHEET_ID = '1Fgn-assiNCTxiGCUALdRX5i3wRrQHbwE7iSisWynj78'

export const RSG_MAIN_SHEET = 'Leaderboard (sub 15)'
export const RSG_STATS_SHEET = 'Stats'
export const RSG_SHEET_LINK = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/edit?usp=sharing`

export function rsgSheetCsvUrl(sheetName) {
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`
}

/** Une ligne par objet, indexé par les en-têtes en minuscules (la 1re colonne sans titre est le classement). */
export function parseRsgCsv(csv) {
  const lines = csv.trim().split(/\r?\n/)
  if (lines.length < 2) return []

  const headers = parseCSVLine(lines[0]).map((header, index) =>
    (header || (index === 0 ? 'classement' : '')).toLowerCase(),
  )

  return lines.slice(1).flatMap((line) => {
    const values = parseCSVLine(line)
    if (values.length !== headers.length) return []
    return [Object.fromEntries(headers.map((header, index) => [header, values[index]]))]
  })
}
