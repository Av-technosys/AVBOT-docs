"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FileText, Search } from "lucide-react";
import { documents } from "@/lib/docs";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const entries = documents.flatMap((document) => [
  {
    title: document.title,
    description: document.description,
    href: document.href,
    parent: "Documentation",
  },
  ...document.sections.map((section) => ({
    title: section.title,
    description: document.description,
    href: `${document.href}#${section.id}`,
    parent: document.title,
  })),
]);

export function DocsSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  const terms = query.toLowerCase().trim().split(/\s+/);
  const results = (
    query.trim()
      ? entries.filter((entry) =>
          terms.every((term) =>
            `${entry.title} ${entry.parent} ${entry.description}`
              .toLowerCase()
              .includes(term),
          ),
        )
      : entries.filter((entry) => entry.parent === "Documentation")
  ).slice(0, 9);
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) setQuery("");
      }}
    >
      <DialogTrigger
        render={
          <Button
            variant="outline"
            aria-label="Search documentation"
            className="h-9 w-9 justify-start bg-muted/40 text-xs text-muted-foreground shadow-none sm:w-56"
          />
        }
      >
        <Search className="size-3.5" />
        <span className="hidden sm:inline">Search documentation...</span>
        <kbd className="ml-auto hidden rounded border bg-background px-1.5 py-0.5 text-[10px] sm:inline">
          ⌘ K
        </kbd>
      </DialogTrigger>
      <DialogContent className="gap-0 p-0 sm:max-w-xl">
        <DialogHeader className="p-5 pb-3">
          <DialogTitle>Search documentation</DialogTitle>
          <DialogDescription>
            Find a guide, endpoint, or topic.
          </DialogDescription>
        </DialogHeader>
        <div className="px-5 pb-4">
          <Input
            autoFocus
            aria-label="Search guides and API topics"
            placeholder="Try “rate limits” or “templates”..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div
          className="max-h-[55vh] space-y-1 overflow-y-auto border-t p-2"
          aria-live="polite"
        >
          {results.map((entry) => (
            <Button
              key={entry.href}
              variant="ghost"
              nativeButton={false}
              render={<Link href={entry.href} onClick={() => setOpen(false)} />}
              className="h-auto w-full justify-start gap-3 rounded-lg px-3 py-3 text-left"
            >
              <FileText className="size-4 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{entry.title}</span>
                <span className="block text-xs font-normal text-muted-foreground">
                  {entry.parent}
                </span>
              </span>
              <ArrowUpRight className="size-3.5 text-muted-foreground" />
            </Button>
          ))}
          {!results.length && (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
              No matches for “{query}”. Try another topic.
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
