import fs from 'fs';
import { loadEnv } from '../../bin/frameworks/system/loadEnv';
import { createGraphics } from '../../bin/usecases/createGraphics';

import figmaTestResponse from '../../testdata/figma.json';
import { testConfig } from '../../testdata/testConfig';

loadEnv();

const FIGMA_TOKEN = process.env.IS_MOCK_ENABLED
  ? 'mocked'
  : process.env.FIGMA_TOKEN;
const FIGMA_URL = process.env.IS_MOCK_ENABLED
  ? 'mocked'
  : process.env.FIGMA_URL;

describe('Failure cases', () => {
  test('It should throw an error if no argument is provided', async () => {
    // @ts-ignore
    await expect(createGraphics()).rejects.toThrowError();
  });

  test('It should throw an error if misconfigured (missing token and URL)', async () => {
    const CONFIG = testConfig;
    const DATA = figmaTestResponse;
    CONFIG.outputFolderGraphics = '__test-graphics__';
    // @ts-ignore
    await expect(createGraphics(CONFIG, DATA)).rejects.toThrowError();
    fs.rmSync(CONFIG.outputFolderGraphics, { recursive: true, force: true });
  });
});

describe('Success cases', () => {
  test('It should write tokens given a valid configuration, valid data and an output folder', async () => {
    const CONFIG = testConfig;
    // @ts-ignore
    CONFIG.token = FIGMA_TOKEN;
    // @ts-ignore
    CONFIG.url = FIGMA_URL;
    const DATA = figmaTestResponse;
    CONFIG.outputFolderGraphics = '__test-graphics-success__';

    // @ts-ignore
    await createGraphics(CONFIG, DATA);
    const FILE_EXISTS = fs.existsSync(CONFIG.outputFolderGraphics);
    expect(FILE_EXISTS).toBeTruthy();
    fs.rmSync(CONFIG.outputFolderGraphics, { recursive: true, force: true });
  });
});
