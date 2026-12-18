import fs from 'fs';

import { Config } from '../../../contracts/Config';
import { ErrorCreateConfigurationNoDefault } from '../../../frameworks/errors/errors';
import { loadFile } from '../../../frameworks/filesystem/loadFile';

import {
  MsgConfigDebugCli,
  MsgConfigDebugEnv,
  MsgConfigDebugFinal,
  MsgConfigDebugRc,
} from '../../../frameworks/messages/messages';
import { getFigmaDocumentId } from '../../../frameworks/string/getFigmaDocumentId';
import { parseCliArgs } from './parseCliArgs';

/**
 * @description Create Figmagic configuration object.
 *
 * Prioritization:
 * 1. User-provided configuration through `figmagic.json` or `.figmagicrc`
 * 2. Command-line arguments and flags
 * 3. Environment variables from `.env`
 * Non-provided values should fall back to defaults outlined in `bin/entities/Config/baseConfig.ts`
 */
export async function createConfiguration(
  baseConfig: Config,
  userConfigPath: string,
  cliArgs: string[],
): Promise<Config> {
  if (!baseConfig) throw Error(ErrorCreateConfigurationNoDefault);

  const defaultConfig: Config = baseConfig;

  // RC file configuration
  const rcConfig: Config = (() => {
    if (userConfigPath && userConfigPath !== '') {
      if (!fs.existsSync(userConfigPath)) return {} as Config;
      try {
        return loadFile(userConfigPath) as Config;
      } catch (error: any) {
        throw Error(
          `Failed to parse user configuration at "${userConfigPath}": ${
            error?.message || error
          }`,
        );
      }
    }
    return {} as Config;
  })();

  // Env var configuration
  const envConfig = {
    token: process.env.FIGMA_TOKEN || rcConfig.token || '',
    url: getEnvUrl(process.env.FIGMA_URL, rcConfig.url || ''),
  };

  // CLI arguments configuration
  const cliConfig = parseCliArgs(cliArgs);

  // Merge configurations in order of prioritization
  // 1. Default config
  // 2. Config file: next highest priority
  // Versioned, "main" local config
  // NOTE: config is not deep-merged
  // 3. Environment config: medium priority
  // Specifically for credentials
  // 4. CLI arguments: highest priority
  // Allow to override on specific commands such as: "figmagic --debug --syncGraphics"
  const CONFIG = {
    ...defaultConfig,
    ...rcConfig,
    ...envConfig,
    ...cliConfig,
    templates: {
      ...defaultConfig.templates,
      ...rcConfig.templates,
      ...cliConfig.templates,
    },
    skipFileGeneration: {
      ...defaultConfig.skipFileGeneration,
      ...rcConfig.skipFileGeneration,
      ...cliConfig.skipFileGeneration,
    },
  };

  if (CONFIG.debugMode === true)
    printConfigs(envConfig, cliConfig, rcConfig, CONFIG);

  return CONFIG;
}

function printConfigs(
  envConfig: Record<string, unknown>,
  cliConfig: Record<string, unknown>,
  rcConfig: Record<string, unknown>,
  config: Record<string, unknown>,
): void {
  console.log(MsgConfigDebugEnv);
  console.log(redactSecrets(envConfig));

  console.log(MsgConfigDebugCli);
  console.log(redactSecrets(cliConfig));

  console.log(MsgConfigDebugRc);
  console.log(redactSecrets(rcConfig));

  console.log(MsgConfigDebugFinal);
  console.log(redactSecrets(config));
}

function redactSecrets(obj: Record<string, unknown>): Record<string, unknown> {
  const redacted = { ...obj };
  for (const key of Object.keys(redacted)) {
    if (key.toLowerCase() === 'token' && redacted[key]) redacted[key] = '***';
  }
  return redacted;
}

const getEnvUrl = (
  processEnvUrl: string | undefined,
  rcConfigUrl: string | undefined,
) => {
  if (processEnvUrl) return getFigmaDocumentId(processEnvUrl);
  if (rcConfigUrl) return getFigmaDocumentId(rcConfigUrl);
  return '';
};
