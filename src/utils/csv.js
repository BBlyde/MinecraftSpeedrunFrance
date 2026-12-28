export function parseCSVLine(line) {
  const fields = []
  let field = ''
  let quoted = false

  for (let index = 0; index < line.length; index++) {
    const char = line[index]
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"'
        index++
      } else {
        quoted = !quoted
      }
    } else if (char === ',' && !quoted) {
      fields.push(field.trim())
      field = ''
    } else {
      field += char
    }
  }

  fields.push(field.trim())
  return fields
}
