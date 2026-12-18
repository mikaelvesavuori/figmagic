import fs from 'fs';
import https from 'https';

import { ErrorDownloadFile } from '../errors/errors';
import { createMissingFoldersFromPath } from '../filesystem/createMissingFoldersFromPath';

const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 30000;

/**
 * @description Download a file from a (https) URL to disk, following redirects.
 */
export async function downloadFile(
  url: string,
  filePath: string,
  redirects = 0,
): Promise<void> {
  if (!url || !filePath) throw Error(ErrorDownloadFile);

  return new Promise((resolve, reject) => {
    const req = https.get(url, (resp) => {
      const statusCode = resp.statusCode ?? 0;

      if (statusCode >= 300 && statusCode < 400 && resp.headers.location) {
        resp.resume();
        if (redirects >= MAX_REDIRECTS) {
          reject(
            new Error(
              `Too many redirects while downloading ${url} (limit ${MAX_REDIRECTS})`,
            ),
          );
          return;
        }
        const next = new URL(resp.headers.location, url).toString();
        resolve(downloadFile(next, filePath, redirects + 1));
        return;
      }

      if (statusCode < 200 || statusCode >= 300) {
        resp.resume();
        reject(
          new Error(`Failed to download ${url} (status code ${statusCode})`),
        );
        return;
      }

      createMissingFoldersFromPath(filePath);
      const write = resp.pipe(fs.createWriteStream(filePath));

      const fail = (error: Error) => {
        write.destroy();
        fs.unlink(filePath, () => reject(error));
      };

      resp.on('error', fail);
      write.on('error', fail);
      write.on('finish', resolve);
    });

    req.setTimeout(REQUEST_TIMEOUT_MS, () =>
      req.destroy(new Error(`Request to ${url} timed out`)),
    );
    req.on('error', (error) => reject(error));
  });
}
