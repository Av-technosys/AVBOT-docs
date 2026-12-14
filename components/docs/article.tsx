import Link from "next/link";
import { ArrowLeft, ArrowRight, Info, Lightbulb } from "lucide-react";
import { documents, getDocument, type DocumentSlug } from "@/lib/docs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TableOfContents } from "@/components/docs/table-of-contents";

export function DocArticle({
  slug,
  children,
}: {
  slug: DocumentSlug;
  children: React.ReactNode;
}) {
  const document = getDocument(slug);
  const index = documents.findIndex((item) => item.slug === slug);
  const previous = documents[index - 1];
  const next = documents[index + 1];
  return (
    <div className="mx-auto grid max-w-[1250px] grid-cols-1 gap-12 px-6 py-12 sm:px-10 sm:py-14 lg:px-12 xl:grid-cols-[minmax(0,1fr)_170px] xl:gap-14">
      <article className="min-w-0 max-w-[790px]">
        <div className="mb-10">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="text-[10px] font-semibold uppercase tracking-[1.8px] text-primary">
              {document.group}
            </span>
            <span className="h-3 border-l" />
            <Badge
              variant="secondary"
              className="h-5 rounded-md px-1.5 font-mono text-[9px] font-normal"
            >
              API v1
            </Badge>
          </div>
          <h1 className="text-[35px] leading-tight font-semibold tracking-[-1.4px] sm:text-[42px]">
            {slug === "overview" ? (
              <>
                Build on <span className="text-primary">AV Bot.</span>
              </>
            ) : (
              document.title
            )}
          </h1>
          <p className="mt-4 max-w-[610px] text-[15px] leading-7 text-muted-foreground">
            {document.description}
          </p>
        </div>
        {children}
        <Separator className="mt-14 mb-7" />
        <nav
          aria-label="Previous and next page"
          className="grid grid-cols-2 gap-5"
        >
          {previous ? (
            <Link
              href={previous.href}
              className="group rounded-lg border p-4 transition-colors hover:border-primary/30 hover:bg-accent/30"
            >
              <span className="mb-2 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Previous
              </span>
              <span className="flex items-center gap-2 text-sm font-medium">
                <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-1" />
                {previous.title}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={next.href}
              className="group rounded-lg border p-4 text-right transition-colors hover:border-primary/30 hover:bg-accent/30"
            >
              <span className="mb-2 block text-[10px] uppercase tracking-wider text-muted-foreground">
                Next
              </span>
              <span className="flex items-center justify-end gap-2 text-sm font-medium">
                {next.title}
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          )}
        </nav>
        <footer className="mt-10 flex items-center justify-between gap-3 text-[10px] text-muted-foreground">
          <span>AV Bot · Developer documentation</span>
          <span>Built for better conversations.</span>
        </footer>
      </article>
      <TableOfContents sections={document.sections} />
    </div>
  );
}

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="doc-content my-10 scroll-mt-28">
      <h2 className="mb-4 text-[21px] font-semibold tracking-[-0.5px]">
        <a href={`#${id}`} className="group inline-flex items-center gap-2">
          {title}
          <span
            aria-hidden
            className="text-base font-normal text-primary opacity-0 group-hover:opacity-60"
          >
            #
          </span>
        </a>
      </h2>
      {children}
    </section>
  );
}

export function Notice({
  title,
  children,
  tip = false,
}: {
  title: string;
  children: React.ReactNode;
  tip?: boolean;
}) {
  const Icon = tip ? Lightbulb : Info;
  return (
    <Alert className="my-6 gap-x-3 rounded-xl border-primary/15 bg-accent/55 p-4 text-foreground">
      <Icon className="size-4 text-primary" />
      <AlertTitle className="mb-1 text-[13px] font-medium">{title}</AlertTitle>
      <AlertDescription className="text-[12.5px] leading-6 text-muted-foreground">
        {children}
      </AlertDescription>
    </Alert>
  );
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: React.ReactNode[][];
}) {
  return (
    <div className="my-5 overflow-hidden rounded-xl border">
      <Table>
        <TableHeader className="bg-muted/60">
          <TableRow>
            {headers.map((header) => (
              <TableHead
                key={header}
                className="h-10 px-4 text-[11px] font-medium"
              >
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index} className="hover:bg-muted/30">
              {row.map((cell, column) => (
                <TableCell
                  key={column}
                  className="px-4 py-3 text-[12px] leading-6 whitespace-normal first:font-medium"
                >
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function Endpoint({
  path,
  method = "POST",
}: {
  path: string;
  method?: "GET" | "POST";
}) {
  return (
    <div className="my-5 flex min-w-0 items-center gap-3 rounded-lg border bg-muted/40 px-4 py-3">
      <Badge className="shrink-0 rounded-md bg-primary/10 font-mono text-[10px] text-primary">
        {method}
      </Badge>
      <code className="overflow-x-auto bg-transparent! p-0! text-xs!">
        {path}
      </code>
    </div>
  );
}

export function InlineLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant="link"
      nativeButton={false}
      render={<Link href={href} />}
      className="h-auto p-0 text-[13px]"
    >
      {children}
      <ArrowRight className="size-3.5" />
    </Button>
  );
}
