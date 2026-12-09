export type Paragraph = {
  key: string
  text: string
}

// The API separates paragraphs with \n. Keys are derived from content (plus an occurrence
// counter for repeated paragraphs), so they stay stable without relying on array indexes.
export const splitParagraphs = (text: string): Paragraph[] => {
  const occurrences = new Map<string, number>()

  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const count = (occurrences.get(line) ?? 0) + 1
      occurrences.set(line, count)
      return { key: `${count}:${line}`, text: line }
    })
}
