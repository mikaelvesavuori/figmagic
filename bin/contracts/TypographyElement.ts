import {
  LetterSpacingUnit,
  OutputFormatColors,
  OutputFormatTokens,
} from './Config';
import { FRAME as Frame } from './Figma';

export type TypographyElement = {
  letterSpacingUnit: LetterSpacingUnit;
  outputFolderTokens: string;
  outputFormatTokens: OutputFormatTokens;
  outputFormatColors: OutputFormatColors;
  remSize: number;
  textElement: Frame;
  usePostscriptFontNames: boolean;
};
