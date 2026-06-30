import type { GitCommitNode } from "@/backend/types";

export type AuthorOption = {
  id: string;
  name: string;
};

function normalizeIdentity(value: string) {
  return value.trim().toLowerCase();
}

export function getAuthorId(commit: Pick<GitCommitNode, "author" | "email">) {
  const email = normalizeIdentity(commit.email);
  return email !== "" ? `email:${email}` : `name:${normalizeIdentity(commit.author)}`;
}

export function getAuthorOptions(commits: GitCommitNode[]): AuthorOption[] {
  const authors = new Map<string, AuthorOption>();
  for (const commit of commits) {
    if (commit.hash === "*") continue;
    const id = getAuthorId(commit);
    if (authors.has(id)) continue;

    const author = commit.author.trim();
    const email = commit.email.trim();
    authors.set(id, {
      id,
      name: email === "" ? author : `${author || email} <${email}>`
    });
  }

  return [...authors.values()].toSorted((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: "base" })
  );
}

export function projectVisibleCommits(
  commits: GitCommitNode[],
  hiddenAuthorIds: ReadonlySet<string>
): GitCommitNode[] {
  const commitsByHash = new Map(commits.map((commit) => [commit.hash, commit]));
  const visibleHashes = new Set(
    commits
      .filter((commit) => commit.hash === "*" || !hiddenAuthorIds.has(getAuthorId(commit)))
      .map((commit) => commit.hash)
  );
  const ancestorCache = new Map<string, string[]>();

  function findVisibleAncestors(hash: string, visiting: Set<string>): string[] {
    if (visibleHashes.has(hash)) return [hash];
    const cached = ancestorCache.get(hash);
    if (cached) return cached;

    const commit = commitsByHash.get(hash);
    if (!commit || visiting.has(hash)) return [];

    visiting.add(hash);
    const ancestors: string[] = [];
    const seen = new Set<string>();
    for (const parentHash of commit.parentHashes) {
      for (const ancestor of findVisibleAncestors(parentHash, visiting)) {
        if (!seen.has(ancestor)) {
          seen.add(ancestor);
          ancestors.push(ancestor);
        }
      }
    }
    visiting.delete(hash);
    ancestorCache.set(hash, ancestors);
    return ancestors;
  }

  return commits
    .filter((commit) => visibleHashes.has(commit.hash))
    .map((commit) => {
      const parentHashes: string[] = [];
      const seen = new Set<string>();
      for (const parentHash of commit.parentHashes) {
        for (const ancestor of findVisibleAncestors(parentHash, new Set([commit.hash]))) {
          if (!seen.has(ancestor)) {
            seen.add(ancestor);
            parentHashes.push(ancestor);
          }
        }
      }
      return {
        hash: commit.hash,
        parentHashes,
        author: commit.author,
        email: commit.email,
        date: commit.date,
        message: commit.message,
        refs: commit.refs
      };
    });
}
