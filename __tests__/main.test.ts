import * as core from '@actions/core';
import * as exec from '@actions/exec';
import * as io from '@actions/io';
import * as fs from 'fs';
import { getTaskOptions, isTaskInstalled, verifyInstallation } from '../src/main';

jest.mock('@actions/core');
jest.mock('@actions/exec');
jest.mock('@actions/io');
jest.mock('fs');

describe('getTaskOptions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('throws error if both version and version-from-file are provided', () => {
    (core.getInput as jest.Mock).mockImplementation((name: string) => {
      if (name === 'version') {
        return '3.43.1';
      }
      if (name === 'version-from-file') {
        return 'version.txt';
      }
      return '';
    });
    expect(() => getTaskOptions()).toThrow(
      'Both version and version-from-file inputs cannot be used together. Please specify only one.'
    );
  });

  test('reads version from file when version-from-file is provided', () => {
    (core.getInput as jest.Mock).mockImplementation((name: string) => {
      if (name === 'version-from-file') {
        return '.task-version';
      }
      return '';
    });

    (fs.readFileSync as jest.Mock).mockReturnValue('3.42.0\n');

    const options = getTaskOptions();
    expect(options.version).toBe('3.42.0');
    expect(fs.readFileSync).toHaveBeenCalledWith('.task-version', 'utf8');
  });

  test('uses default version when neither version nor version-from-file is provided', () => {
    (core.getInput as jest.Mock).mockReturnValue('');

    const options = getTaskOptions();
    expect(options.version).toBe('latest');
  });
});

describe('isTaskInstalled', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns true when Task is installed', async () => {
    (io.which as jest.Mock).mockResolvedValue('/usr/local/bin/task');
    await expect(isTaskInstalled()).resolves.toBe(true);
    expect(io.which).toHaveBeenCalledWith('task', false);
  });

  test('returns false when Task is not installed', async () => {
    (io.which as jest.Mock).mockResolvedValue('');
    await expect(isTaskInstalled()).resolves.toBe(false);
  });

  test('does not shell out to which', async () => {
    (io.which as jest.Mock).mockResolvedValue('');
    await isTaskInstalled();
    expect(exec.exec).not.toHaveBeenCalledWith('which', expect.anything());
  });
});

describe('verifyInstallation', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('runs the given executable rather than looking it up again', async () => {
    const taskPath = 'D:\\a\\_temp\\task-runner\\task.exe';
    (exec.exec as jest.Mock).mockImplementation(
      async (
        _cmd: string,
        _args: string[],
        options: { listeners: { stdout: (b: Buffer) => void } }
      ) => {
        options.listeners.stdout(Buffer.from('Task version: v3.55.0'));
        return 0;
      }
    );
    await expect(verifyInstallation(taskPath)).resolves.toBeUndefined();
    expect(exec.exec).toHaveBeenCalledWith(taskPath, ['--version'], expect.anything());
    expect(exec.getExecOutput).not.toHaveBeenCalled();
  });

  test('fails when Task prints no version', async () => {
    (exec.exec as jest.Mock).mockResolvedValue(0);
    await expect(verifyInstallation('/usr/local/bin/task')).rejects.toThrow('No version returned');
  });
});
