/** Parse and check the `repo` argument of send_instruction. Pure, no I/O. */

export type RepoRef = { owner: string; name: string; url: string };

/** Accepts "owner/repo", "github.com/owner/repo" or a full https URL (with or without .git). */
export function parseRepo(input: string): RepoRef | null {
  const cleaned = input
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/^github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
  const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(cleaned);
  if (!match) return null;
  const [, owner, name] = match;
  return { owner, name, url: `https://github.com/${owner}/${name}` };
}

export function repoAllowed(repo: RepoRef, allowed: string[]): boolean {
  if (allowed.length === 0) return true;
  return allowed.includes(`${repo.owner}/${repo.name}`.toLowerCase());
}
