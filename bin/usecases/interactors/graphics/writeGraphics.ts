import path from 'path';

import { Config } from '../../../contracts/Config';
import { FileList } from '../../../contracts/Files';
import {
  ErrorWriteGraphics,
  ErrorWriteGraphicsDownloadFailed,
  ErrorWriteGraphicsInvalidFileName,
} from '../../../frameworks/errors/errors';
import { createFolder } from '../../../frameworks/filesystem/createFolder';
import { resolvePathInsideCwd } from '../../../frameworks/filesystem/resolvePathInsideCwd';
import { downloadFile } from '../../../frameworks/network/downloadFile';

/**
 * @description Write image assets from Figma page to disk
 */
export async function writeGraphics(
  fileList: FileList[],
  config: Config,
): Promise<void> {
  if (!fileList || !config) throw Error(ErrorWriteGraphics);

  const { outputFolderGraphics } = config;
  const folder = resolvePathInsideCwd(outputFolderGraphics);
  createFolder(folder);

  await Promise.all(
    fileList.map((file: FileList) => {
      const filePath = path.resolve(folder, file.file);
      if (filePath !== folder && !filePath.startsWith(folder + path.sep)) {
        throw Error(ErrorWriteGraphicsInvalidFileName(file.file));
      }

      return downloadFile(file.url, filePath).catch((error: any) => {
        throw Error(
          ErrorWriteGraphicsDownloadFailed(file.file, error?.message || error),
        );
      });
    }),
  );
}
