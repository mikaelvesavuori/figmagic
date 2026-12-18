import { OutputFormatColors } from '../../../../contracts/Config';
import { Imports } from '../../../../contracts/Imports';
import { ParsedElementMetadataInterface } from '../../../../contracts/ParsedElementMetadataInterface';
import { Color } from '../../../../contracts/Parsing';
import { ErrorParseBorderColor } from '../../../../frameworks/errors/errors';
import { getTokenMatch } from '../getTokenMatch';
import { updateParsing } from './updateParsing';

type BorderColorParams = {
  colors: Color;
  borderColor: string;
  remSize: number;
  outputFormatColors: OutputFormatColors;
};

export function parseBorderColor(
  css: string,
  imports: Imports[],
  params: BorderColorParams,
): ParsedElementMetadataInterface {
  if (!css || !imports || !params) throw Error(ErrorParseBorderColor);

  const { colors, borderColor, remSize, outputFormatColors } = params;

  const { updatedCss, updatedImports } = getTokenMatch(
    colors,
    'colors',
    'border-color',
    borderColor,
    remSize,
    outputFormatColors,
  );

  return updateParsing(css, updatedCss, imports, updatedImports);
}
