import * as path from 'path';

import { FigmaResponse } from '../../contracts/FigmaData';
import { ErrorGetDataLocal } from '../errors/errors';
import { loadFile } from '../filesystem/loadFile';
import { resolvePathInsideCwd } from '../filesystem/resolvePathInsideCwd';
import { MsgSetDataFromLocal } from '../messages/messages';

/**
 * @description Helper to get Figma data from local source
 */
export function getDataLocal(
  figmagicFolder: string,
  figmaData: string,
): FigmaResponse {
  if (!figmagicFolder || !figmaData) throw Error(ErrorGetDataLocal);
  console.log(MsgSetDataFromLocal);
  const filePath = resolvePathInsideCwd(path.join(figmagicFolder, figmaData));
  return loadFile(filePath) as FigmaResponse;
}
