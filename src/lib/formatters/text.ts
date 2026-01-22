/**
 * French typography formatting utilities
 * Following French typographic conventions for punctuation and quotes
 */

/**
 * Applies French typography rules:
 * - Non-breaking space before: ?, !, :, ;, », %
 * - Non-breaking space after: «
 * - Converts straight quotes to guillemets
 */
export function formatFrenchText(text: string) {
  return text
    // Add non-breaking space before double punctuation
    .replace(/\s([?!:;»%])/g, '\u00A0$1')
    // Add non-breaking space after «
    .replace(/«\s/g, '«\u00A0')
    // Convert straight quotes to guillemets
    .replace(/"([^"]+)"/g, '« $1 »');
}

/**
 * Ensures proper non-breaking spaces in common French phrases
 */
export function formatFrenchPhrase(text: string) {
  return formatFrenchText(text);
}
