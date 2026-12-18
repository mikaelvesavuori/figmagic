import fs from 'fs';
import path from 'path';

import { ErrorCreateMissingFoldersFromPath } from '../errors/errors';

/**
 * @description Create the directory (tree) needed for a file path to be written.
 * A trailing slash marks the argument as a directory path itself.
 */
export function createMissingFoldersFromPath(filePath: string): void {
  if (!filePath) throw Error(ErrorCreateMissingFoldersFromPath);

  const directoryPath =
    filePath.endsWith('/') || filePath.endsWith(path.sep)
      ? filePath
      : path.dirname(filePath);

  if (directoryPath && !fs.existsSync(directoryPath))
    fs.mkdirSync(directoryPath, { recursive: true });
}
