import fs from 'fs';

const SUPPORTED_KEYS = new Set(['FIGMA_TOKEN', 'FIGMA_URL']);

/**
 * @description Loads Figmagic environment variables if an `.env` file exists.
 *
 * Lines are expected to be `KEY=value` pairs. Values may be single- or
 * double-quoted, may contain `=` characters, and real environment variables
 * take precedence over `.env` file values.
 */
export function loadEnv(): void {
  const filePath = `${process.cwd()}/.env`;
  if (!fs.existsSync(filePath)) return;

  const file = fs.readFileSync(filePath, 'utf-8');

  const variables = file
    .split('\n')
    .map((line: string) => line.trim())
    .filter((line: string) => line.length > 0 && !line.startsWith('#'));

  variables.forEach((variable: string) => {
    const index = variable.indexOf('=');
    if (index <= 0) return;

    const key = variable.substring(0, index).trim();
    if (!SUPPORTED_KEYS.has(key)) return;

    let value = variable.substring(index + 1).trim();

    // Strip matching surrounding quotes
    const firstChar = value.charAt(0);
    const lastChar = value.charAt(value.length - 1);
    if (
      value.length >= 2 &&
      ((firstChar === '"' && lastChar === '"') ||
        (firstChar === "'" && lastChar === "'"))
    ) {
      value = value.substring(1, value.length - 1);
    }

    // Real environment variables take precedence over the .env file
    if (process.env[key]) return;

    process.env[key] = value;
  });
}
