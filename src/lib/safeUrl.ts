/** Only ordinary web links are ever put in a link or button: never "javascript:" or other schemes typed by a user. */
export function safeUrl(value: unknown): string | undefined {
  const v = typeof value === 'string' ? value.trim() : '';
  return /^https?:\/\/[^\s]{3,500}$/i.test(v) ? v : undefined;
}
