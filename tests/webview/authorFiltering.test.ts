import { beforeAll, describe, expect, it } from "vitest";

import type { GitCommitNode } from "@/backend/types";
import type * as GG from "@/types";

import { createVscodeMock, receive, setupHtml } from "./setup";

const REPO_A = "/workspace/repo-a";
const REPO_B = "/workspace/repo-b";

const commits: GitCommitNode[] = [
  {
    hash: "alice",
    parentHashes: ["bob"],
    author: "Alice",
    email: "alice@example.com",
    date: 3,
    message: "Alice commit",
    refs: [{ hash: "alice", name: "main", type: "head" }]
  },
  {
    hash: "bob",
    parentHashes: ["charlie"],
    author: "Bob",
    email: "bob@example.com",
    date: 2,
    message: "Bob commit",
    refs: []
  },
  {
    hash: "charlie",
    parentHashes: [],
    author: "Charlie",
    email: "charlie@example.com",
    date: 1,
    message: "Charlie commit",
    refs: []
  }
];

const uncommittedChanges: GitCommitNode = {
  hash: "*",
  parentHashes: ["alice"],
  author: "*",
  email: "",
  date: 4,
  message: "Uncommitted Changes",
  refs: []
};

function load(commitsToLoad = commits) {
  receive({ command: "loadBranches", branches: ["main"], head: "main", hard: true, isRepo: true });
  receive({
    command: "loadCommits",
    commits: commitsToLoad,
    head: commitsToLoad[0]?.hash ?? null,
    moreCommitsAvailable: false,
    hard: true
  });
}

describe("author filtering", () => {
  const viewState: GG.GitGraphViewState = {
    autoCenterCommitDetailsView: true,
    dateFormat: "Date & Time",
    fetchAvatars: false,
    graphColours: ["#0085d9"],
    graphStyle: "rounded",
    initialLoadCommits: 300,
    lastActiveRepo: REPO_A,
    loadMoreCommits: 75,
    repos: {
      [REPO_A]: { columnWidths: null },
      [REPO_B]: { columnWidths: null }
    },
    showCurrentBranchByDefault: false
  };
  let vscodeMock: ReturnType<typeof createVscodeMock>;

  beforeAll(async () => {
    vscodeMock = createVscodeMock();
    setupHtml(viewState);
    await import("@/webview/main");
    load(commits.slice(0, 2));
  });

  it("filters immediately, keeps the menu open, and supports search and bulk actions", () => {
    const authorSelect = document.getElementById("authorSelect")!;
    const currentValue = authorSelect.querySelector<HTMLElement>(".dropdownCurrentValue")!;
    expect(currentValue.textContent).toBe("All Authors");
    expect(authorSelect.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')).toHaveLength(
      2
    );

    currentValue.click();
    const alice = authorSelect.querySelector<HTMLInputElement>(
      '[data-value="email:alice@example.com"] input'
    )!;
    alice.click();

    expect(authorSelect.classList.contains("dropdownOpen")).toBe(true);
    expect(currentValue.textContent).toBe("1 of 2 Authors");
    expect(
      Array.from(document.querySelectorAll<HTMLElement>("tr.commit")).map((row) => row.dataset.hash)
    ).toEqual(["bob"]);
    expect(document.querySelectorAll("#commitGraph circle")).toHaveLength(1);
    expect(vscodeMock.sentMessages.at(-1)).toMatchObject({
      command: "saveRepoState",
      repo: REPO_A,
      state: { hiddenAuthorIds: ["email:alice@example.com"] }
    });

    load();
    const charlie = authorSelect.querySelector<HTMLInputElement>(
      '[data-value="email:charlie@example.com"] input'
    )!;
    expect(charlie.checked).toBe(true);
    expect(currentValue.textContent).toBe("2 of 3 Authors");

    const filter = authorSelect.querySelector<HTMLInputElement>(".dropdownFilterInput")!;
    filter.value = "charlie";
    filter.dispatchEvent(new InputEvent("input", { bubbles: true }));
    expect((charlie.closest("label") as HTMLElement).style.display).toBe("flex");
    const reloadedAlice = authorSelect.querySelector<HTMLInputElement>(
      '[data-value="email:alice@example.com"] input'
    )!;
    expect((reloadedAlice.closest("label") as HTMLElement).style.display).toBe("none");

    const actions = Array.from(
      authorSelect.querySelectorAll<HTMLButtonElement>(".checkboxDropdownAction")
    );
    actions.find((button) => button.textContent === "Clear All")!.click();
    expect(document.querySelectorAll("tr.commit")).toHaveLength(0);
    expect(document.querySelector(".emptyAuthorFilter")?.textContent).toContain(
      "No commits match the selected authors."
    );

    load([uncommittedChanges, ...commits]);
    expect(document.querySelector("tr.unsavedChanges")?.textContent).toContain(
      "Uncommitted Changes"
    );
    expect(document.querySelector(".emptyAuthorFilter")?.textContent).toContain(
      "No commits match the selected authors."
    );

    actions.find((button) => button.textContent === "Select All")!.click();
    expect(document.querySelectorAll("tr.commit")).toHaveLength(3);
    expect(currentValue.textContent).toBe("All Authors");
  });

  it("keeps exclusions independent when switching repositories", () => {
    const authorSelect = document.getElementById("authorSelect")!;
    const alice = authorSelect.querySelector<HTMLInputElement>(
      '[data-value="email:alice@example.com"] input'
    )!;
    alice.click();
    expect(alice.checked).toBe(false);
    expect(vscodeMock.sentMessages.at(-1)).toMatchObject({
      command: "saveRepoState",
      repo: REPO_A,
      state: { hiddenAuthorIds: ["email:alice@example.com"] }
    });

    const repoSelect = document.getElementById("repoSelect")!;
    repoSelect.querySelector<HTMLElement>(".dropdownCurrentValue")!.click();
    const repoBOption = Array.from(
      repoSelect.querySelectorAll<HTMLElement>(".dropdownOption")
    ).find((option) => option.textContent === "repo-b")!;
    repoBOption.click();
    load([commits[0]]);
    expect(
      authorSelect.querySelector<HTMLInputElement>('[data-value="email:alice@example.com"] input')!
        .checked
    ).toBe(true);

    repoSelect.querySelector<HTMLElement>(".dropdownCurrentValue")!.click();
    const repoAOption = Array.from(
      repoSelect.querySelectorAll<HTMLElement>(".dropdownOption")
    ).find((option) => option.textContent === "repo-a")!;
    repoAOption.click();
    load();
    expect(
      authorSelect.querySelector<HTMLInputElement>('[data-value="email:alice@example.com"] input')!
        .checked
    ).toBe(false);
  });
});
