/**
 * Parseur CSV GÉNÉRIQUE — csv (texte) → objets exploitables.
 *
 * Ne connaît ni les colonnes ni le nombre de lignes à l'avance : il lit les
 * en-têtes de la première ligne et en fait les clés de chaque objet renvoyé.
 * N'importe quel CSV « lambda » avec une ligne d'en-tête passe.
 *
 *   parseCsv('nom,age\n"Rakoto",30')  // → [{ nom: 'Rakoto', age: '30' }]
 *
 * Ce qu'il gère :
 *   - virgules internes à une cellule entre guillemets  →  "a,b" reste une cellule
 *   - guillemets échappés à la mode CSV                 →  "" devient "
 *   - fins de ligne \n et \r\n
 *   - lignes vides ignorées
 *
 * Ce qu'il NE gère PAS (volontairement, pour rester simple) :
 *   - séparateur autre que la virgule (passer `separator` pour ; ou tab)
 *   - retour à la ligne À L'INTÉRIEUR d'une cellule entre guillemets
 */

/**
 * Découpe UNE ligne CSV en cellules.
 *
 * Gère les guillemets (virgules internes protégées) et les guillemets échappés
 * (`""` → `"`). Les cellules sont `trim()`ées.
 *
 * @example parseCsvLine('a,"b,c",d')  // → ['a', 'b,c', 'd']
 */
export function parseCsvLine(line: string, separator = ','): string[] {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"' // guillemet échappé ("")
          i++
        } else {
          inQuotes = false
        }
      } else {
        current += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === separator) {
      cells.push(current)
      current = ''
    } else {
      current += char
    }
  }

  cells.push(current)
  return cells.map((cell) => cell.trim())
}

/**
 * Texte CSV complet → tableau d'objets ligne.
 *
 * Les clés de chaque objet sont les en-têtes (1ʳᵉ ligne). Le nombre de colonnes
 * et de lignes est déduit du fichier : rien n'est codé en dur.
 *
 * @param text      Contenu brut du fichier CSV.
 * @param separator Séparateur de colonnes (défaut « , » ; passer « ; » ou « \t »).
 * @returns Un objet par ligne de données. Tableau vide si moins de 2 lignes
 *          (pas d'en-tête ou aucune donnée).
 *
 * @example
 *   parseCsv('nom,age\n"Rakoto",30\nRabe,25')
 *   // → [{ nom: 'Rakoto', age: '30' }, { nom: 'Rabe', age: '25' }]
 */
export function parseCsv(text: string, separator = ','): Record<string, string>[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)

  const [headerLine, ...dataLines] = lines
  if (!headerLine || dataLines.length === 0) {
    return []
  }

  const headers = parseCsvLine(headerLine, separator)

  return dataLines.map((line) => {
    const cells = parseCsvLine(line, separator)
    const row: Record<string, string> = {}
    headers.forEach((header, i) => {
      row[header] = cells[i] ?? ''
    })
    return row
  })
}
