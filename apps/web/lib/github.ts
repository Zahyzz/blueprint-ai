import { Octokit } from "@octokit/rest";

interface RepoInfo {
  owner: string;
  name: string;
  url: string;
}

interface CommitResult {
  sha: string;
}

interface GitHubLabel {
  name: string;
  color: string;
  description: string;
}

interface GitHubIssueInput {
  title: string;
  body: string;
  labels: string[];
  sprint?: string;
  storyPoints?: number;
  priority?: string;
}

interface SprintInput {
  name: string;
  issueIndexes?: number[];
}

/**
 * Create a new GitHub repository.
 */
export async function createGitHubRepo(
  token: string,
  name: string,
  description: string,
  isPrivate: boolean = false
): Promise<RepoInfo> {
  const octokit = new Octokit({ auth: token });

  const { data } = await octokit.repos.createForAuthenticatedUser({
    name,
    description,
    private: isPrivate,
    auto_init: false,
  });

  return {
    owner: data.owner.login,
    name: data.name,
    url: data.html_url,
  };
}

/**
 * Commit multiple files to a GitHub repository in a single commit.
 * Uses the Git Data API to create a tree and commit.
 */
export async function commitFilesToRepo(
  token: string,
  owner: string,
  repo: string,
  files: Record<string, string>,
  message: string
): Promise<CommitResult> {
  const octokit = new Octokit({ auth: token });

  // Create blobs for all files
  const blobs = await Promise.all(
    Object.entries(files).map(async ([path, content]) => {
      const { data } = await octokit.git.createBlob({
        owner,
        repo,
        content: Buffer.from(content).toString("base64"),
        encoding: "base64",
      });
      return { path, sha: data.sha };
    })
  );

  // Create tree
  const { data: tree } = await octokit.git.createTree({
    owner,
    repo,
    tree: blobs.map((blob) => ({
      path: blob.path,
      mode: "100644" as const,
      type: "blob" as const,
      sha: blob.sha,
    })),
  });

  // Create commit
  const { data: commit } = await octokit.git.createCommit({
    owner,
    repo,
    message,
    tree: tree.sha,
  });

  // Update main branch reference
  try {
    await octokit.git.updateRef({
      owner,
      repo,
      ref: "heads/main",
      sha: commit.sha,
    });
  } catch {
    // If main doesn't exist, create it
    await octokit.git.createRef({
      owner,
      repo,
      ref: "refs/heads/main",
      sha: commit.sha,
    });
  }

  return { sha: commit.sha };
}

/**
 * Create labels and issues in a GitHub repository.
 */
export async function createGitHubIssues(
  token: string,
  owner: string,
  repo: string,
  labels: GitHubLabel[],
  issues: GitHubIssueInput[],
  sprints: SprintInput[]
): Promise<{
  issuesCreated: number;
  labels: string[];
  sprints: { name: string; issueNumbers: number[] }[];
}> {
  const octokit = new Octokit({ auth: token });

  // Create labels (ignore if they already exist)
  const createdLabels: string[] = [];
  for (const label of labels) {
    try {
      await octokit.issues.createLabel({
        owner,
        repo,
        name: label.name,
        color: label.color,
        description: label.description,
      });
      createdLabels.push(label.name);
    } catch {
      // Label may already exist
      createdLabels.push(label.name);
    }
  }

  // Create milestones for sprints
  const milestoneMap: Record<string, number> = {};
  for (const sprint of sprints) {
    try {
      const { data } = await octokit.issues.createMilestone({
        owner,
        repo,
        title: sprint.name,
      });
      milestoneMap[sprint.name] = data.number;
    } catch {
      // Milestone may already exist
    }
  }

  // Create issues
  const issueNumbers: number[] = [];
  for (const issue of issues) {
    try {
      const milestoneNumber = issue.sprint
        ? milestoneMap[issue.sprint]
        : undefined;

      const body = [
        issue.body,
        issue.storyPoints ? `\n**Story Points**: ${issue.storyPoints}` : "",
        issue.priority ? `\n**Priority**: ${issue.priority}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const { data } = await octokit.issues.create({
        owner,
        repo,
        title: issue.title,
        body,
        labels: issue.labels.filter((l) =>
          createdLabels.includes(l)
        ),
        milestone: milestoneNumber,
      });

      issueNumbers.push(data.number);
    } catch (err) {
      console.error(`Failed to create issue "${issue.title}":`, err);
    }
  }

  // Map sprints to issue numbers
  const sprintResults = sprints.map((sprint) => {
    const sprintIssueNumbers = (sprint.issueIndexes || [])
      .filter((idx) => idx < issueNumbers.length)
      .map((idx) => issueNumbers[idx]);
    return { name: sprint.name, issueNumbers: sprintIssueNumbers };
  });

  return {
    issuesCreated: issueNumbers.length,
    labels: createdLabels,
    sprints: sprintResults,
  };
}
