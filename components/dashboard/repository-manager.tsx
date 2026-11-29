"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleAlert,
  GitBranch,
  LockKeyhole,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  beginGitHubInstallation,
  fetchInstallations,
  fetchSavedRepositories,
  type AuthorizedRepository,
  type AuthorizedRepositoryPage,
  type Repository,
  type RepositoryInstallation,
} from "@/lib/repositories";
import { api } from "@/lib/axios";

function errorMessage(error: unknown) {
  if (axios.isAxiosError<{ detail?: string }>(error)) {
    return error.response?.data?.detail ?? "The request could not be completed.";
  }
  return "The request could not be completed.";
}

export function RepositoryManager() {
  const [installations, setInstallations] = useState<RepositoryInstallation[]>([]);
  const [repositories, setRepositories] = useState<Repository[]>([]);
  const [available, setAvailable] = useState<AuthorizedRepository[]>([]);
  const [selectedInstallation, setSelectedInstallation] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingAvailable, setIsLoadingAvailable] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [addingRepositoryId, setAddingRepositoryId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [installationItems, savedRepositories] = await Promise.all([
        fetchInstallations(),
        fetchSavedRepositories(),
      ]);
      setInstallations(installationItems);
      setRepositories(savedRepositories);
      setSelectedInstallation((current) =>
        installationItems.some((item) => item.id === current)
          ? current
          : installationItems[0]?.id ?? "",
      );
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchInstallations(), fetchSavedRepositories()])
      .then(([installationItems, savedRepositories]) => {
        if (!active) return;
        setInstallations(installationItems);
        setRepositories(savedRepositories);
        setSelectedInstallation((current) =>
          installationItems.some((item) => item.id === current)
            ? current
            : installationItems[0]?.id ?? "",
        );
      })
      .catch((error: unknown) => {
        if (active) setLoadError(errorMessage(error));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedInstallation) return;

    let active = true;
    api
      .get<AuthorizedRepositoryPage>("/v1/repositories/authorized-repositories", {
        params: {
          installation_id: selectedInstallation,
          page,
          limit: 10,
        },
      })
      .then(({ data }) => {
        if (!active) return;
        setAvailable((current) =>
          page === 1 ? data.items : [...current, ...data.items],
        );
        setHasMore(data.has_more);
      })
      .catch((error: unknown) => {
        if (active) setActionError(errorMessage(error));
      })
      .finally(() => {
        if (active) {
          setIsLoadingAvailable(false);
          setIsLoadingMore(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedInstallation, page]);

  async function addRepository(repository: AuthorizedRepository) {
    if (!selectedInstallation) return;
    setAddingRepositoryId(repository.github_repository_id);
    setActionError(null);
    try {
      await api.post("/v1/repositories/", {
        installation_id: selectedInstallation,
        github_repository_id: repository.github_repository_id,
      });
      setAvailable((current) =>
        current.map((item) =>
          item.github_repository_id === repository.github_repository_id
            ? { ...item, is_selected: true }
            : item,
        ),
      );
      setRepositories(await fetchSavedRepositories());
    } catch (error) {
      setActionError(errorMessage(error));
    } finally {
      setAddingRepositoryId(null);
    }
  }

  function loadMore() {
    setIsLoadingMore(true);
    setPage((current) => current + 1);
  }

  const selected = installations.find(
    (installation) => installation.id === selectedInstallation,
  );

  return (
    <main className="mx-auto w-full max-w-6xl space-y-8 p-4 sm:p-8">
      <header className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            Workspace / repositories
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Repositories
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Choose the repositories Schema Guard can access. Installing the
            GitHub App does not add repositories to your workspace.
          </p>
        </div>
        {installations.length > 0 && (
          <Button
            onClick={beginGitHubInstallation}
            variant="outline"
            className="shrink-0"
          >
            <GitBranch aria-hidden="true" />
            Add GitHub installation
          </Button>
        )}
      </header>

      {loadError && (
        <div
          className="flex items-start gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
          role="alert"
        >
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div className="flex-1">{loadError}</div>
          <Button variant="outline" size="sm" onClick={() => void reload()}>
            <RefreshCw aria-hidden="true" />
            Retry
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)]">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      ) : installations.length === 0 ? (
        <section className="mx-auto flex min-h-[55vh] max-w-2xl flex-col items-center justify-center rounded-2xl border bg-card px-6 py-12 text-center shadow-sm">
          <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
            <GitBranch aria-hidden="true" size={27} />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">
            Connect your GitHub installation
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            Authorize Schema Guard in GitHub first. You can then select exactly
            which repositories to add.
          </p>
          <Button className="mt-6" size="lg" onClick={beginGitHubInstallation}>
            <GitBranch aria-hidden="true" />
            Install Schema Guard on GitHub
            <ArrowUpRight aria-hidden="true" />
          </Button>
        </section>
      ) : (
        <>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(18rem,0.65fr)]">
            <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
              <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold">Available on GitHub</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Add repositories one at a time to authorize Schema Guard.
                  </p>
                </div>
                <label className="relative min-w-48">
                  <span className="sr-only">Choose a GitHub installation</span>
                  <select
                    className="h-9 w-full appearance-none rounded-md border border-input bg-background px-3 pr-9 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    value={selectedInstallation}
                    onChange={(event) => {
                      setSelectedInstallation(event.target.value);
                      setAvailable([]);
                      setHasMore(false);
                      setIsLoadingAvailable(true);
                      setActionError(null);
                      setPage(1);
                    }}
                  >
                    {installations.map((installation) => (
                      <option key={installation.id} value={installation.id}>
                        {installation.account_login} ({installation.account_type})
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute right-3 top-2.5 size-4 text-muted-foreground"
                  />
                </label>
              </div>

              {selected && (
                <div className="flex items-center gap-2 border-b bg-muted/30 px-5 py-3 text-xs text-muted-foreground">
                  <GitBranch aria-hidden="true" className="size-3.5" />
                  Showing repositories granted to{" "}
                  <span className="font-medium text-foreground">
                    {selected.account_login}
                  </span>
                  <span className="ml-auto">
                    {selected.repository_selection === "all"
                      ? "All repositories"
                      : "Selected repositories"}
                  </span>
                </div>
              )}

              {actionError && (
                <p className="border-b bg-destructive/5 px-5 py-3 text-sm text-destructive" role="alert">
                  {actionError}
                </p>
              )}

              {isLoadingAvailable && page === 1 ? (
                <div className="space-y-3 p-5">
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                  <Skeleton className="h-16" />
                </div>
              ) : available.length === 0 ? (
                <div className="px-5 py-12 text-center">
                  <p className="font-medium">No repositories available</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Check the installation’s repository access in GitHub.
                  </p>
                </div>
              ) : (
                <ul className="divide-y">
                  {available.map((repository) => (
                    <li
                      key={repository.github_repository_id}
                      className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg border bg-background text-muted-foreground">
                          {repository.is_private ? (
                            <LockKeyhole aria-hidden="true" className="size-4" />
                          ) : (
                            <GitBranch aria-hidden="true" className="size-4" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {repository.full_name}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {repository.default_branch
                              ? `Default branch: ${repository.default_branch}`
                              : "No default branch"}
                            {repository.is_private ? " · Private" : " · Public"}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant={repository.is_selected ? "secondary" : "default"}
                        disabled={
                          repository.is_selected ||
                          addingRepositoryId === repository.github_repository_id
                        }
                        onClick={() => void addRepository(repository)}
                      >
                        {repository.is_selected ? (
                          <>
                            <Check aria-hidden="true" />
                            Added
                          </>
                        ) : addingRepositoryId === repository.github_repository_id ? (
                          <>
                            <RefreshCw aria-hidden="true" className="animate-spin" />
                            Adding
                          </>
                        ) : (
                          <>
                            <Plus aria-hidden="true" />
                            Add repository
                          </>
                        )}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}

              {hasMore && (
                <div className="border-t p-4 text-center">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isLoadingMore}
                    onClick={loadMore}
                  >
                    {isLoadingMore && (
                      <RefreshCw aria-hidden="true" className="animate-spin" />
                    )}
                    Load more repositories
                  </Button>
                </div>
              )}
            </section>

            <section className="rounded-xl border bg-card shadow-sm">
              <div className="border-b p-5">
                <h2 className="font-semibold">Added to Schema Guard</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  Only repositories you explicitly add appear here.
                </p>
              </div>
              {repositories.length === 0 ? (
                <div className="px-5 py-10 text-center">
                  <div className="mx-auto mb-3 grid size-10 place-items-center rounded-xl bg-muted text-muted-foreground">
                    <Plus aria-hidden="true" className="size-5" />
                  </div>
                  <p className="text-sm font-medium">No repositories added yet</p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Select a repository from your GitHub installation to get
                    started.
                  </p>
                </div>
              ) : (
                <ul className="divide-y">
                  {repositories.map((repository) => (
                    <li
                      className="flex items-center gap-3 px-5 py-4"
                      key={repository.id}
                    >
                      <div className="grid size-8 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Check aria-hidden="true" className="size-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {repository.full_name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {repository.is_private ? "Private" : "Public"}
                          {repository.openapi_path
                            ? ` · ${repository.openapi_path}`
                            : ""}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}
