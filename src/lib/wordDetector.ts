function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/['']/g, "'")
    .replace(/[""]/g, '"')
    .trim()
}

// Aliases for words the speech API commonly mishears or varies
export const WORD_ALIASES: Record<string, string[]> = {
  'ci/cd': ['ci cd', 'cicd', 'continuous integration'],
  'a/b test': ['ab test', 'a b test', 'split test'],
  'mvp': ['minimum viable product', 'm v p'],
  'roi': ['return on investment', 'r o i'],
  'api': ['a p i'],
  'sla': ['s l a', 'service level agreement'],
  'devops': ['dev ops', 'dev-ops'],
  'kubernetes': ['kube', 'k8s'],
  'low-hanging fruit': ['low hanging fruit'],
  'double-click': ['double click'],
  'go-to-market': ['go to market'],
  'end-to-end': ['end to end'],
  'test driven': ['tdd', 'test driven development'],
  'event driven': ['event driven architecture'],
  'peel back the onion': ['peel the onion'],
}

export function detectWords(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>
): string[] {
  const normalized = normalizeText(transcript)
  const detected: string[] = []

  for (const word of cardWords) {
    if (alreadyFilled.has(word.toLowerCase())) continue

    const normalizedWord = normalizeText(word)

    // Multi-word phrases: substring match
    if (normalizedWord.includes(' ')) {
      if (normalized.includes(normalizedWord)) {
        detected.push(word)
      }
    } else {
      // Single words: word-boundary regex
      const regex = new RegExp(`\\b${escapeRegex(normalizedWord)}\\b`, 'i')
      if (regex.test(normalized)) {
        detected.push(word)
      }
    }
  }

  return detected
}

export function detectWordsWithAliases(
  transcript: string,
  cardWords: string[],
  alreadyFilled: Set<string>
): string[] {
  const detected = detectWords(transcript, cardWords, alreadyFilled)
  const detectedSet = new Set(detected.map(w => w.toLowerCase()))
  const normalized = normalizeText(transcript)

  for (const word of cardWords) {
    const lower = word.toLowerCase()
    if (alreadyFilled.has(lower) || detectedSet.has(lower)) continue

    const aliases = WORD_ALIASES[lower]
    if (!aliases) continue

    for (const alias of aliases) {
      if (normalized.includes(normalizeText(alias))) {
        detected.push(word)
        detectedSet.add(lower)
        break
      }
    }
  }

  return detected
}
