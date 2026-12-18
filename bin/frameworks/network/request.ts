import https, { RequestOptions } from 'https';

import { isJsonString } from '../filesystem/isJsonString';

const FIGMA_API_HOST = 'api.figma.com';
const REQUEST_TIMEOUT_MS = 30000;
const MAX_RATE_LIMIT_RETRIES = 3;
const MAX_RETRY_DELAY_MS = 60000;

/**
 * @description HTTPS request helper function for the Figma API.
 * Accepts either an API path (e.g. `/v1/files/:id`) or a full Figma API URL.
 * Requests are pinned to the Figma API host; anything else is rejected.
 */
export async function request(
  urlPath: string,
  figmaToken?: string,
  retriesLeft: number = MAX_RATE_LIMIT_RETRIES,
): Promise<any> {
  if (!urlPath) throw Error('Missing URL path for request');

  let hostname = FIGMA_API_HOST;
  let path = urlPath;

  if (/^https?:\/\//i.test(urlPath)) {
    let url: URL;
    try {
      url = new URL(urlPath);
    } catch {
      throw Error(`Invalid URL: ${urlPath}`);
    }

    if (url.hostname !== FIGMA_API_HOST) {
      throw Error(
        `Refusing to send a request to non-Figma API host: ${url.hostname}`,
      );
    }

    hostname = url.hostname;
    path = url.pathname + url.search;
  }

  const options: RequestOptions = {
    hostname,
    path,
    port: 443,
    method: 'GET',
    timeout: REQUEST_TIMEOUT_MS,
    headers: {
      'Content-Type': 'application/json',
      'Accept-Charset': 'UTF-8',
      ...(figmaToken ? { 'X-Figma-Token': figmaToken } : {}),
    },
  };

  let data = '';

  return new Promise((resolve, reject) => {
    const req = https.get(options, (resp) => {
      const statusCode = resp.statusCode ?? 0;
      if (statusCode === 429 && retriesLeft > 0) {
        resp.resume();
        const retryAfter = Number(resp.headers['retry-after']);
        const delayMs =
          Number.isFinite(retryAfter) && retryAfter >= 0
            ? Math.min(retryAfter * 1000, MAX_RETRY_DELAY_MS)
            : 2000;
        resolve(
          sleep(delayMs).then(() =>
            request(urlPath, figmaToken, retriesLeft - 1),
          ),
        );
        return;
      }
      resp.on('data', (chunk) => {
        if (statusCode >= 200 && statusCode < 300) data += chunk;
      });
      resp.on('end', () => {
        if (statusCode < 200 || statusCode >= 300) {
          const hint =
            statusCode === 429
              ? ` (rate limited${
                  resp.headers['retry-after']
                    ? `, retry after ${resp.headers['retry-after']}s`
                    : ''
                }${
                  resp.headers['x-figma-upgrade-link']
                    ? `; see ${resp.headers['x-figma-upgrade-link']}`
                    : ''
                })`
              : '';
          reject(
            new Error(
              `Request to ${path} failed with status code ${statusCode}${hint}`,
            ),
          );
          return;
        }
        if (isJsonString(data)) {
          try {
            resolve(JSON.parse(data));
            return;
          } catch {
            // Fall through and resolve with the raw body
          }
        }
        resolve(data);
      });
      resp.on('error', (error) => reject(error));
    });
    req.on('timeout', () =>
      req.destroy(new Error(`Request to ${path} timed out`)),
    );
    req.on('error', (error) => reject(error));
  });
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
