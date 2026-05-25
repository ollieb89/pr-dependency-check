import * as core from '@actions/core';
import * as github from '@actions/github';

export async function run(): Promise<void> {
  try {
    const token = core.getInput('github-token', { required: true });
    const octokit = github.getOctokit(token);
    const context = github.context;

    if (!context.payload.pull_request) {
      core.setFailed('This action only works on pull requests.');
      return;
    }

    const { data: files } = await octokit.rest.pulls.listFiles({
      owner: context.repo.owner,
      repo: context.repo.repo,
      pull_number: context.payload.pull_request.number,
    });

    const changedFiles = files.map(f => f.filename);
    const hasPackageJson = changedFiles.includes('package.json');
    const hasPackageLock = changedFiles.includes('package-lock.json');

    if (hasPackageJson && !hasPackageLock) {
      core.setFailed('package.json was modified, but package-lock.json was not. Please update your lockfile.');
    } else if (!hasPackageJson && hasPackageLock) {
      core.setFailed('package-lock.json was modified, but package.json was not. Please ensure this is intentional.');
    } else {
      core.info('Dependency consistency check passed.');
    }
  } catch (error) {
    if (error instanceof Error) core.setFailed(error.message);
  }
}

if (require.main === module) {
  run();
}
