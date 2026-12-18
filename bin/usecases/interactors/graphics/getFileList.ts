import { ApiResponse } from '../../../contracts/ApiResponse';
import { FileList, Id } from '../../../contracts/Files';

import {
  ErrorGetFileList,
  ErrorGetFileListNoMatchingId,
} from '../../../frameworks/errors/errors';
import { sanitizeRelativePath } from '../../../frameworks/string/sanitizeRelativePath';

/**
 * @description Get cleaned list of files
 */
export const getFileList = (
  response: ApiResponse,
  ids: Id[],
  outputFormatGraphics: string,
): FileList[] => {
  if (!response || !ids || !outputFormatGraphics) throw Error(ErrorGetFileList);

  return Object.entries(response.images).map((image) => {
    const match = ids.filter((id) => id.id === image[0]);
    if (!match || match.length === 0)
      throw Error(ErrorGetFileListNoMatchingId(image[0]));

    const safeName =
      sanitizeRelativePath(match[0].name) ||
      `graphic-${match[0].id.replace(/[^A-Za-z0-9_-]/g, '-')}`;

    return {
      url: image[1],
      file: `${safeName}.${outputFormatGraphics}`,
    };
  });
};
