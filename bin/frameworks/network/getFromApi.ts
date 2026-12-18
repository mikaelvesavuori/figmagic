import { ApiResponse } from '../../contracts/ApiResponse';
import {
  ErrorGetFromApi,
  ErrorGetFromApiInvalidValues,
  ErrorGetFromApiMissingValues,
  ErrorGetFromApiNoMatchingVersion,
} from '../errors/errors';
import { isJsonString } from '../filesystem/isJsonString';
import { request } from './request';

/**
 * @description Get data from the Figma API
 *
 * The `figmaUrl` argument is expected to be a Figma file key, optionally
 * followed by a query string (e.g. `abc123?ids=1:2&format=svg`).
 */
export async function getFromApi(
  figmaToken: string,
  figmaUrl: string,
  versionName?: string | null,
  type: 'files' | 'images' = 'files',
): Promise<ApiResponse> {
  if (!figmaToken || !figmaUrl) throw Error(ErrorGetFromApiMissingValues);

  // Split off and validate the file key; the remainder is treated as a query string
  const [fileKey, query] = figmaUrl.split('?') as [string, string?];
  if (!/^[\w-]+$/.test(fileKey)) throw Error(ErrorGetFromApiInvalidValues);

  const params: string[] = [];
  if (query) params.push(query);

  // The versionName option only makes sense for file data, not image renders
  if (versionName && type === 'files') {
    const versions = await request(`/v1/files/${fileKey}/versions`, figmaToken)
      .then((res) => {
        if (isJsonString(res)) return JSON.parse(res);
        return res;
      })
      .catch((error: any) => {
        throw Error(ErrorGetFromApi(error?.message || error));
      });

    const requestedVersion = versions.versions?.filter(
      (_version: Record<string, any>) => _version.label === versionName,
    );
    const requestedVersionId = requestedVersion?.[0]?.id;

    if (!requestedVersionId) {
      throw Error(ErrorGetFromApiNoMatchingVersion(versionName));
    }

    params.push(`version=${requestedVersionId}`);
  }

  const endpoint = `/v1/${type}/${fileKey}${
    params.length > 0 ? `?${params.join('&')}` : ''
  }`;

  return request(endpoint, figmaToken).catch((error: any) => {
    throw Error(ErrorGetFromApi(error?.message || error));
  });
}
