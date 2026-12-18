import { Graphic } from '../../../contracts/Graphic';

import { ErrorProcessGraphicElementsMap } from '../../../frameworks/errors/errors';
import { sanitizeStringPascalCase } from '../../../frameworks/string/sanitizeString';
/**
 * @description Create raw file content for the graphic elements index/map file
 */
export function processGraphicElementsMap(graphics: Graphic[]): string {
  if (!graphics) throw Error(ErrorProcessGraphicElementsMap);
  if (graphics.length === 0) throw Error(ErrorProcessGraphicElementsMap);

  const entries = graphics.map((graphic: Graphic) => {
    const relativePath = sanitizeStringPascalCase(graphic.name);
    const identifier = getIdentifierFromPath(relativePath);
    const folder = String(graphic.config.outputFolderElements).replace(
      /[^A-Za-z0-9_\/-]/g,
      '',
    );
    return { identifier, importPath: `./${folder}/${relativePath}` };
  });

  const imports = entries
    .map(
      ({
        identifier,
        importPath,
      }: {
        identifier: string;
        importPath: string;
      }) => `import ${identifier} from '${importPath}';\n`,
    )
    .join('');

  const exports = entries
    .map(({ identifier }: { identifier: string }) => `  ${identifier},\n`)
    .join('');

  return `${imports}\nexport const Graphics = {\n${exports}};\n`;
}

// Derive a valid JS identifier from a (sanitized) path, e.g. "icons/arrowLeft" -> "IconsArrowleft"
const getIdentifierFromPath = (path: string): string => {
  const words = path.match(/[A-Za-z0-9]+/g);
  if (!words || words.length === 0) return 'Graphic';
  const identifier = words
    .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
    .join('');
  return /^[0-9]/.test(identifier) ? `Graphic${identifier}` : identifier;
};
