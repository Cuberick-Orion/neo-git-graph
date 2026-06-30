import { describe, expect, it } from "vitest";

import type { GitCommitNode } from "@/backend/types";
import { getAuthorId, getAuthorOptions, projectVisibleCommits } from "@/webview/utils/authorFilter";

function commit(
  hash: string,
  author: string,
  email: string,
  parentHashes: string[] = [],
  refs: GitCommitNode["refs"] = []
): GitCommitNode {
  return { hash, author, email, parentHashes, refs, date: 1, message: hash };
}

describe("author identities", () => {
  it("normalizes email and falls back to normalized name", () => {
    expect(getAuthorId(commit("a", "Alice", " Alice@Example.com "))).toBe(
      "email:alice@example.com"
    );
    expect(getAuthorId(commit("b", " Alice Smith ", ""))).toBe("name:alice smith");
  });

  it("groups by email, keeps the newest loaded name, and sorts labels", () => {
    const options = getAuthorOptions([
      commit("a", "Zoe New", "shared@example.com"),
      commit("b", "Zoe Old", "SHARED@example.com"),
      commit("c", "Alice", "alice@example.com"),
      commit("*", "*", "")
    ]);

    expect(options).toEqual([
      { id: "email:alice@example.com", name: "Alice <alice@example.com>" },
      { id: "email:shared@example.com", name: "Zoe New <shared@example.com>" }
    ]);
  });
});

describe("projectVisibleCommits", () => {
  it("reconnects a linear history across hidden commits without mutating raw parents", () => {
    const commits = [
      commit("a", "Alice", "alice@example.com", ["b"]),
      commit("b", "Bob", "bob@example.com", ["c"]),
      commit("c", "Carol", "carol@example.com")
    ];
    const before = structuredClone(commits);

    const visible = projectVisibleCommits(commits, new Set(["email:bob@example.com"]));

    expect(visible.map((item) => item.hash)).toEqual(["a", "c"]);
    expect(visible[0].parentHashes).toEqual(["c"]);
    expect(commits).toEqual(before);
  });

  it("expands hidden merge parents and deduplicates shared ancestors", () => {
    const commits = [
      commit("top", "Alice", "alice@example.com", ["merge"]),
      commit("merge", "Bob", "bob@example.com", ["left", "right"]),
      commit("left", "Carol", "carol@example.com", ["root"]),
      commit("right", "Dan", "dan@example.com", ["root"]),
      commit("root", "Eve", "eve@example.com")
    ];

    const visible = projectVisibleCommits(
      commits,
      new Set(["email:bob@example.com", "email:carol@example.com", "email:dan@example.com"])
    );

    expect(visible[0].parentHashes).toEqual(["root"]);
  });

  it("hides commits carrying refs when their author is excluded", () => {
    const commits = [
      commit(
        "hidden",
        "Bob",
        "bob@example.com",
        [],
        [{ hash: "hidden", name: "main", type: "head" }]
      )
    ];

    expect(projectVisibleCommits(commits, new Set(["email:bob@example.com"]))).toEqual([]);
  });

  it("always keeps uncommitted changes and reconnects through a hidden HEAD", () => {
    const commits = [
      commit("*", "*", "", ["head"]),
      commit("head", "Bob", "bob@example.com", ["base"]),
      commit("base", "Alice", "alice@example.com")
    ];

    const visible = projectVisibleCommits(commits, new Set(["email:bob@example.com"]));

    expect(visible.map((item) => item.hash)).toEqual(["*", "base"]);
    expect(visible[0].parentHashes).toEqual(["base"]);
  });

  it("returns no commits when every committed author is hidden", () => {
    const commits = [commit("a", "Alice", "alice@example.com")];
    expect(projectVisibleCommits(commits, new Set(["email:alice@example.com"]))).toEqual([]);
  });
});
