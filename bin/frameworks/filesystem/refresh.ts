import fs from 'fs';

import { ErrorRefresh } from '../errors/errors';
import { createFolder } from './createFolder';
import { resolvePathInsideCwd } from './resolvePathInsideCwd';

/**
 * @description Refreshing a folder can happen in two ways:
 * 1. If it exists: Delete and then re-create it.
 * 2. If it does not exist: Create it.
 *
 * The resolved path must live inside the current working directory, and
 * may never be the working directory itself.
 */
export function refresh(
  folderPath: string,
  trashExistingFolder = true,
): string {
  if (!folderPath) throw Error(ErrorRefresh);

  const resolvedPath = resolvePathInsideCwd(folderPath);
  if (resolvedPath === process.cwd()) throw Error(ErrorRefresh);

  if (trashExistingFolder && fs.existsSync(resolvedPath)) {
    fs.rmSync(resolvedPath, { recursive: true });
  }

  createFolder(resolvedPath);
  return resolvedPath;
}
