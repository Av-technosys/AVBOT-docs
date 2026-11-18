"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Terminal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function CodeBlock({
  code,
  language = "json",
  title,
}: {
  code: string;
  language?: string;
  title?: string;
}) {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
    "idle",
  );
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopyState("idle"), 2200);
  }
  return (
    <div className="dark code-panel my-5 overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
      <div className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4">
        <span className="flex items-center gap-2 font-mono text-[11px] text-muted-foreground">
          <Terminal className="size-3.5" />
          {title ?? language}
        </span>
        <Button
          variant="ghost"
          size="sm"
          onClick={copy}
          aria-label="Copy code"
          className="h-7 text-[11px] text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          {copyState === "copied" ? <Check /> : <Copy />}
          <span aria-live="polite">
            {copyState === "copied"
              ? "Copied"
              : copyState === "failed"
                ? "Select to copy"
                : "Copy"}
          </span>
        </Button>
      </div>
      <pre
        tabIndex={0}
        aria-label={title ?? `${language} code example`}
        className="overflow-x-auto p-5 font-mono text-[12px] leading-7 outline-offset-[-3px] sm:text-[12.5px]"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function RequestExample({
  curl,
  javascript,
}: {
  curl: string;
  javascript: string;
}) {
  return (
    <Tabs defaultValue="curl" className="my-5 gap-0">
      <TabsList
        variant="line"
        aria-label="Request example language"
        className="gap-4"
      >
        <TabsTrigger value="curl" className="px-1 text-xs">
          cURL
        </TabsTrigger>
        <TabsTrigger value="javascript" className="px-1 text-xs">
          JavaScript
        </TabsTrigger>
      </TabsList>
      <TabsContent value="curl">
        <CodeBlock code={curl} language="bash" title="Request · cURL" />
      </TabsContent>
      <TabsContent value="javascript">
        <CodeBlock
          code={javascript}
          language="javascript"
          title="Request · Node.js"
        />
      </TabsContent>
    </Tabs>
  );
}
