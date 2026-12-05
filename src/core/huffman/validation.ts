const ALLOWED_PATTERN = /^[a-zA-Z0-9 ]+$/;

export type ValidationResult =
  | { valid: true }
  | { valid: false; error: string; invalidChars?: string[] };

export function isAllowedCharCode(code: number): boolean {
  return (
    code === 32 ||
    (code >= 48 && code <= 57) ||
    (code >= 65 && code <= 90) ||
    (code >= 97 && code <= 122)
  );
}

export function validateInput(text: string): ValidationResult {
  if (text.length === 0) {
    return { valid: false, error: "Input string cannot be empty." };
  }

  if (!ALLOWED_PATTERN.test(text)) {
    const invalidSet = new Set<string>();
    for (const ch of text) {
      if (!isAllowedCharCode(ch.charCodeAt(0))) {
        invalidSet.add(ch);
      }
    }
    return {
      valid: false,
      error:
        "Invalid characters found. Only a-z, A-Z, 0-9, and spaces are allowed.",
      invalidChars: Array.from(invalidSet),
    };
  }

  return { valid: true };
}
