"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, GitBranch, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchSavedRepositories,
  type Repository,
} from "@/lib/repositories";

export function DashboardHome({ slug }: { slug: string }) {
  const [repositories, setRepositories] = useState<Repository[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSavedRepositories()
      .then((items) => {
        if (active) setRepositories(items);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const repositoryPath = `/${encodeURIComponent(slug)}/repositories`;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col p-4 sm:p-8">
      {repositories === null && !error ? (
        <section className="space-y-4 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <Skeleton className="size-12 rounded-xl" />
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-full max-w-xl" />
        </section>
      ) : error ? (
        <section
          className="rounded-xl border border-destructive/30 bg-card p-6 text-center shadow-sm"
          role="alert"
        >
          <h1 className="text-xl font-semibold">Could not load your repositories</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Check your connection and try again.
          </p>
          <Button
            className="mt-5"
            render={<Link href={repositoryPath} />}
            variant="outline"
          >
            Open repositories
          </Button>
        </section>
      ) : repositories?.length === 0 ? (
        <section className="my-auto flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
          <div className="mb-6 grid size-16 place-items-center rounded-2xl bg-primary/10 text-primary">
            <GitBranch aria-hidden="true" size={30} />
          </div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Your workspace is ready
          </p>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Add a repository now
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
            Connect your GitHub installation, then choose the repositories you
            want Schema Guard to watch. Nothing is added until you choose it.
          </p>
          <Button
            className="mt-7"
            size="lg"
            render={<Link href={repositoryPath} />}
          >
            Add repo
            <ArrowRight aria-hidden="true" />
          </Button>
        </section>
      ) : (
        <section className="flex min-h-[65vh] flex-col items-center justify-center rounded-xl border border-dashed bg-card/70 px-6 text-center">
          <div className="mb-5 grid size-12 place-items-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck aria-hidden="true" size={24} />
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary">
            GitHub connected as {slug}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Your dashboard is taking shape
          </h1>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">
            Repository analytics and schema insights will be available here in
            a future update.
          </p>
        </section>
      )}
    </main>
  );
}
