import { ErrorGetFigmaDocumentId } from '../../frameworks/errors/errors';

/**
 * @description Get Figma document ID, by either getting the ID substring from a full URL or passing through what seems like an ID
 */
export function getFigmaDocumentId(url: string): string {
  if (!url) throw Error(ErrorGetFigmaDocumentId);

  // e.g. https://www.figma.com/file/<id>/Name or https://www.figma.com/design/<id>/Name
  const match = url.match(
    /^https?:\/\/(www\.)?figma\.com\/(file|design|board|slides)\/([A-Za-z0-9]+)/,
  );
  return match ? match[3] : url;
}
