import path from 'path';

import { ErrorPathOutsideCwd } from '../errors/errors';

/**
 * @description Resolve a (potentially relative) path against the current working
 * directory, refusing to return a path that points outside of it.
 */
export function resolvePathInsideCwd(input: string): string {
  const cwd = process.cwd();
  const resolved = path.resolve(cwd, input);

  const isInside = resolved === cwd || resolved.startsWith(cwd + path.sep);
  if (!isInside) throw Error(ErrorPathOutsideCwd(input));

  return resolved;
}
