// Indonesian & English profanity / vulgarity word list (normalized lowercase roots)
const PROFANITY_WORDS = new Set([
  // Indonesian profanity & vulgarities
  "anjing",
  "anjir",
  "anjay",
  "anjg",
  "anj",
  "ajg",
  "babi",
  "bangsat",
  "bgst",
  "bajingan",
  "brengsek",
  "bedebah",
  "biadab",
  "bacot",
  "bacod",
  "bct",
  "bencong",
  "bego",
  "bodoh",
  "goblok",
  "gblk",
  "goblog",
  "tolol",
  "tll",
  "idiot",
  "dungu",
  "kampret",
  "keparat",
  "kontol",
  "kntl",
  "kntol",
  "memek",
  "mmk",
  "jembut",
  "jmbt",
  "ngentot",
  "ngtd",
  "entot",
  "ngewe",
  "pepek",
  "ppk",
  "perek",
  "lonte",
  "pelacur",
  "pecun",
  "jablay",
  "sange",
  "bokep",
  "porno",
  "mesum",
  "pantek",
  "panteq",
  "pukimak",
  "kimak",
  "jancok",
  "jancuk",
  "dancok",
  "dancuk",
  "cuk",
  "cok",
  "asu",
  "asw",
  "tai",
  "taik",
  "tahi",
  "setan",
  "iblis",
  "laknat",
  "bangke",
  "sialan",
  "kepala",
  "monyet",
  "kunyuk",
  "sontoloyo",
  "geblek",
  "gila",
  "sarap",
  "sinting",
  "peju",
  "titit",
  "tetek",
  "toket",
  "colmek",
  "coli",
  "masturbasi",
  // English profanity & slurs
  "fuck",
  "fucker",
  "fucking",
  "fucked",
  "fck",
  "fuk",
  "motherfucker",
  "mf",
  "shit",
  "shitty",
  "bullshit",
  "bitch",
  "bitches",
  "bastard",
  "asshole",
  "arsehole",
  "dick",
  "dickhead",
  "cock",
  "pussy",
  "cunt",
  "whore",
  "slut",
  "retard",
  "retarded",
  "nigger",
  "nigga",
  "faggot",
  "fag",
  "porn",
  "porno",
  "hentai",
  "stfu",
  "wtf",
])

// Remove overly generic non-profane words that might appear in normal Indonesian sentences
PROFANITY_WORDS.delete("kepala")
PROFANITY_WORDS.delete("gila")

const LEET_MAP: Record<string, string> = {
  "0": "o",
  "1": "i",
  "3": "e",
  "4": "a",
  "5": "s",
  "7": "t",
  "@": "a",
  "$": "s",
  "!": "i",
}

function normalizeToken(token: string): string {
  const mapped = token
    .toLowerCase()
    .replace(/[013457@$!]/g, (ch) => LEET_MAP[ch] ?? ch)
    .replace(/[^a-z]/g, "")
  // Collapse 3+ repeated letters (e.g., "anjiiiing" -> "anjing", "fuuuuck" -> "fuck")
  return mapped.replace(/([a-z])\1{2,}/g, "$1")
}

function collapseAllRepeats(token: string): string {
  return token.replace(/([a-z])\1+/g, "$1")
}

export function containsProfanity(text: string): boolean {
  if (!text || !text.trim()) return false

  // Split by whitespace and common separators while also checking obfuscated tokens like "f.u.c.k" or "a-n-j-i-n-g"
  const rawTokens = text.split(/[\s,;:!?()[\]{}"'`~]+/).filter(Boolean)

  for (const raw of rawTokens) {
    const normalized = normalizeToken(raw)
    if (!normalized) continue
    if (PROFANITY_WORDS.has(normalized)) return true
    const collapsed = collapseAllRepeats(normalized)
    if (PROFANITY_WORDS.has(collapsed)) return true
  }

  // Also check single-letter-spaced obfuscations like "a n j i n g" or "f u c k"
  const spacedMatch = text.match(/(?:\b[a-zA-Z0-9@$!]\s+){2,}[a-zA-Z0-9@$!]\b/g)
  if (spacedMatch) {
    for (const seq of spacedMatch) {
      const joined = normalizeToken(seq.replace(/\s+/g, ""))
      if (
        PROFANITY_WORDS.has(joined) ||
        PROFANITY_WORDS.has(collapseAllRepeats(joined))
      ) {
        return true
      }
    }
  }

  return false
}

export const PROFANITY_ERROR_MESSAGE =
  "Mohon gunakan bahasa yang sopan dan santun tanpa kata kasar."
