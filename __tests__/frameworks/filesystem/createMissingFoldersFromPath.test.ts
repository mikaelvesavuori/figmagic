import fs from 'fs';
import { ErrorCreateMissingFoldersFromPath } from '../../../bin/frameworks/errors/errors';
import { createMissingFoldersFromPath } from '../../../bin/frameworks/filesystem/createMissingFoldersFromPath';

describe('Failure cases', () => {
  test('It should throw an error if no argument is provided', () => {
    // @ts-ignore
    expect(() => createMissingFoldersFromPath()).toThrowError(
      ErrorCreateMissingFoldersFromPath,
    );
  });
});

describe('Success cases', () => {
  test('It should be able to successfully create a set of nested folders if they do not exist', async () => {
    const PATH = `./___createMissingFoldersFromPath1___/asdf/qwerty/`;

    createMissingFoldersFromPath(PATH);
    const FILE_EXISTS = fs.existsSync(PATH);
    expect(FILE_EXISTS).toBe(true);
    fs.rmSync('___createMissingFoldersFromPath1___', {
      recursive: true,
      force: true,
    });
  });

  test('It should create the parent directory of a given file path', async () => {
    const PATH = `./___createMissingFoldersFromPath2___/file.txt`;

    createMissingFoldersFromPath(PATH);
    const FILE_EXISTS = fs.existsSync(`./___createMissingFoldersFromPath2___`);
    expect(FILE_EXISTS).toBe(true);
    fs.rmSync('___createMissingFoldersFromPath2___', {
      recursive: true,
      force: true,
    });
  });

  test('It should not do anything if the path does not contain slashes', async () => {
    const PATH = `___createMissingFoldersFromPath3___`;

    createMissingFoldersFromPath(PATH);
    const FILE_EXISTS = fs.existsSync(PATH);
    expect(FILE_EXISTS).toBe(false);
    fs.rmSync('___createMissingFoldersFromPath3___', {
      recursive: true,
      force: true,
    });
  });
});
