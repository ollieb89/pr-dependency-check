import * as core from '@actions/core';
import * as github from '@actions/github';
import { run } from '../src/main';

jest.mock('@actions/core');
jest.mock('@actions/github');

describe('pr-dependency-check', () => {
  let mockOctokit: any;

  beforeEach(() => {
    mockOctokit = {
      rest: {
        pulls: {
          listFiles: jest.fn()
        }
      }
    };
    (github.getOctokit as jest.Mock).mockReturnValue(mockOctokit);
    (github.context as any) = {
      repo: { owner: 'owner', repo: 'repo' },
      payload: { pull_request: { number: 123 } }
    };
  });

  it('fails if only package.json is changed', async () => {
    mockOctokit.rest.pulls.listFiles.mockResolvedValue({
      data: [{ filename: 'package.json' }]
    });
    (core.getInput as jest.Mock).mockReturnValue('fake-token');

    await run();

    expect(core.setFailed).toHaveBeenCalledWith(
      'package.json was modified, but package-lock.json was not. Please update your lockfile.'
    );
  });

  it('passes if both are changed', async () => {
    mockOctokit.rest.pulls.listFiles.mockResolvedValue({
      data: [
        { filename: 'package.json' },
        { filename: 'package-lock.json' }
      ]
    });
    (core.getInput as jest.Mock).mockReturnValue('fake-token');

    await run();

    expect(core.info).toHaveBeenCalledWith('Dependency consistency check passed.');
  });
});
