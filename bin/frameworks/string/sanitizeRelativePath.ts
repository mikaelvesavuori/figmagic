/**
 * @description Sanitize an untrusted relative file path (e.g. derived from Figma
 * layer names). Keeps letters, digits, dashes, underscores and forward slashes.
 * Dots and backslashes are dropped, which eliminates path traversal segments
 * such as "." and "..".
 */
export function sanitizeRelativePath(input: string): string {
  return input
    .split(/[/\\]/)
    .map((segment) => segment.trim().replace(/[^A-Za-z0-9_-]/g, ''))
    .filter((segment) => segment.length > 0)
    .join('/');
}
