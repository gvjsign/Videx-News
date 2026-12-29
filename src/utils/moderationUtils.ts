/**
 * Content Moderation Utility for Videx News
 * Protects the platform from spam, pornographic/adult content, and vulgar profanity.
 */

// Comprehensive lists of forbidden terms (case-insensitive checks)
const VULGAR_WORDS = [
  'fuck', 'shit', 'bitch', 'asshole', 'cunt', 'dick', 'cock', 'pussy', 'bastard',
  'slut', 'whore', 'motherfucker', 'bolli', 'puka', 'lanja', 'boku', 'modda', // multi-language vulgarities
];

const ADULT_WORDS = [
  'porn', 'xxx', 'sex', 'nsfw', 'adult video', 'nude', 'naked', 'milf', 'orgy',
  'fetish', 'striptease', 'gangbang', 'anal', 'boobs', 'pussy', 'cock'
];

const SPAM_WORDS = [
  'free crypto', 'win free money', 'click here to claim', 'earn $1000 a day',
  'viagra cheap', 'enhancement pills', 'casino bonus code', 'whatsapp me for hookup',
  'telegram hookup', 'sugar daddy dating'
];

export interface ModerationResult {
  isAllowed: boolean;
  reason?: string;
  category?: 'profanity' | 'adult' | 'spam' | 'clean';
}

export function moderateContent(text: string): ModerationResult {
  if (!text || typeof text !== 'string') {
    return { isAllowed: true, category: 'clean' };
  }

  const lower = text.toLowerCase();

  // Check vulgarity
  for (const word of VULGAR_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(lower) || lower.includes(word)) {
      return {
        isAllowed: false,
        reason: 'Content contains prohibited vulgar or profane language.',
        category: 'profanity'
      };
    }
  }

  // Check adult / pornographic content
  for (const word of ADULT_WORDS) {
    const regex = new RegExp(`\\b${word}\\b`, 'i');
    if (regex.test(lower) || lower.includes(word)) {
      return {
        isAllowed: false,
        reason: 'Content violates community guidelines regarding adult or sexually explicit material.',
        category: 'adult'
      };
    }
  }

  // Check spam
  for (const word of SPAM_WORDS) {
    if (lower.includes(word)) {
      return {
        isAllowed: false,
        reason: 'Content flagged as potential spam or malicious promotion.',
        category: 'spam'
      };
    }
  }

  return { isAllowed: true, category: 'clean' };
}

export function moderateVideoUpload(title: string, description: string): ModerationResult {
  const titleCheck = moderateContent(title);
  if (!titleCheck.isAllowed) {
    return {
      isAllowed: false,
      reason: `Video Title Rejected: ${titleCheck.reason}`,
      category: titleCheck.category
    };
  }

  const descCheck = moderateContent(description);
  if (!descCheck.isAllowed) {
    return {
      isAllowed: false,
      reason: `Video Description Rejected: ${descCheck.reason}`,
      category: descCheck.category
    };
  }

  return { isAllowed: true, category: 'clean' };
}

export function moderateComment(text: string): ModerationResult {
  const check = moderateContent(text);
  if (!check.isAllowed) {
    return {
      isAllowed: false,
      reason: `Comment Blocked: ${check.reason}`,
      category: check.category
    };
  }
  return { isAllowed: true, category: 'clean' };
}
