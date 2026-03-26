/**
 * Smart Link Parser - Parses raw text input to extract post numbers, URLs, and status.
 * Supports Bengali text and various receipt formats.
 */

export interface ParsedLink {
  post_number: number;
  url: string;
  instruction: string;
  status: 'ACTIVE' | 'SKIP';
}

/**
 * Parse raw batch text into structured link objects.
 * Handles formats like:
 *   "🪷 Receipt No: 57 📌 (নেই — Skipped)"
 *   "Receipt No: 58 📌 https://facebook.com/..."
 *   "58. https://facebook.com/... (LOVE)"
 */
export function parseLinks(rawText: string): ParsedLink[] {
  const lines = rawText.split('\n').filter(line => line.trim() !== '');
  const links: ParsedLink[] = [];

  // Instruction types to detect
  const instructionTypes = ['LOVE', 'SAD', 'CARE', 'WOW', 'HAHA', 'ANGRY', 'GENERAL'];

  for (const line of lines) {
    const trimmed = line.trim();

    // Try to extract post/receipt number
    let postNumber: number | null = null;
    const receiptMatch = trimmed.match(/(?:Receipt\s*No[:\s]*|#|Post\s*(?:No)?[:\s]*)(\d+)/i);
    const simpleNumMatch = trimmed.match(/^[🪷🌸📌\s]*(\d+)[\.\)\-\s]/);

    if (receiptMatch) {
      postNumber = parseInt(receiptMatch[1]);
    } else if (simpleNumMatch) {
      postNumber = parseInt(simpleNumMatch[1]);
    }

    if (postNumber === null) continue;

    // Check for skip indicators
    const isSkip = /নেই|skip|skipped|unavailable|not\s*found|N\/A/i.test(trimmed)
      || !/https?:\/\//i.test(trimmed);

    // Extract URL if present
    let url = '';
    const urlMatch = trimmed.match(/(https?:\/\/[^\s\)\]>]+)/i);
    if (urlMatch) {
      url = urlMatch[1];
    }

    // Detect instruction type
    let instruction = 'GENERAL';
    for (const type of instructionTypes) {
      if (new RegExp(`\\b${type}\\b`, 'i').test(trimmed)) {
        instruction = type;
        break;
      }
    }

    // Also check for emoji-based instruction hints
    if (/❤️|♥|love/i.test(trimmed)) instruction = 'LOVE';
    else if (/😢|😭|sad/i.test(trimmed)) instruction = 'SAD';
    else if (/🤗|care/i.test(trimmed)) instruction = 'CARE';
    else if (/😮|😲|wow/i.test(trimmed)) instruction = 'WOW';

    links.push({
      post_number: postNumber,
      url: isSkip ? '' : url,
      instruction,
      status: isSkip ? 'SKIP' : 'ACTIVE',
    });
  }

  return links;
}

/**
 * Parse raw comment text into clean comment strings.
 * Removes numbering (Bengali/English), bullets, dashes.
 * Splits by newlines.
 */
export function parseComments(rawText: string): string[] {
  const lines = rawText.split('\n').filter(line => line.trim() !== '');
  const comments: string[] = [];

  for (const line of lines) {
    // Remove Bengali digits numbering: ১. ২. etc.
    // Remove English numbering: 1. 2. etc.
    // Remove bullets: - • * etc.
    let cleaned = line.trim()
      .replace(/^[০-৯\d]+[\.\)\-\s]+/, '')   // Remove numbered prefixes
      .replace(/^[\-•\*\>\|]+\s*/, '')          // Remove bullet prefixes
      .replace(/^[🪷🌸📌⭐💫✨🔹🔸]+\s*/, '') // Remove emoji prefixes
      .trim();

    if (cleaned.length > 0) {
      comments.push(cleaned);
    }
  }

  return comments;
}

/**
 * Pick N random non-duplicate comments from a pool.
 */
export function pickRandomComments(pool: string[], count: number = 6): string[] {
  if (pool.length === 0) return [];
  const min = Math.min(count, pool.length);
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, min);
}
