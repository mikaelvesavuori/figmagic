import { WriteOperation } from '../../../contracts/Write';
import { ErrorWriteTokens } from '../../../frameworks/errors/errors';
import { writeFile } from '../../../frameworks/filesystem/writeFile';

/**
 * @description Write processed tokens to file
 */
export function writeTokens(processedTokens: WriteOperation[]): void {
  if (!processedTokens) throw Error(ErrorWriteTokens);

  processedTokens.forEach((token) => writeFile(token));
}
