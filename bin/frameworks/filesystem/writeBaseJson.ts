import path from 'path';

import { FigmaData } from '../../contracts/FigmaData';
import { ErrorWriteBaseJson } from '../errors/errors';
import { MsgWriteBaseFile } from '../messages/messages';
import { refresh } from './refresh';
import { resolvePathInsideCwd } from './resolvePathInsideCwd';
import { write } from './write';

/**
 * @description Write base Figma JSON document to disk
 */
export async function writeBaseJson(
  figmagicFolder: string,
  figmaData: string,
  data: FigmaData | Record<string, unknown>,
): Promise<void> {
  if (!figmagicFolder || !figmaData || !data) throw Error(ErrorWriteBaseJson);

  console.log(MsgWriteBaseFile);

  const resolvedFolder = resolvePathInsideCwd(figmagicFolder);
  const filePath = resolvePathInsideCwd(path.join(resolvedFolder, figmaData));

  refresh(resolvedFolder);
  write(filePath, JSON.stringify(data));
}
