import Link from "next/link";
import {
  ArrowUpRight,
  Braces,
  Check,
  FileStack,
  MessageSquare,
  Plug,
  ShieldCheck,
  Zap,
} from "lucide-react";
import {
  DocArticle,
  InlineLink,
  Notice,
  Section,
} from "@/components/docs/article";
import { RequestExample } from "@/components/docs/code-block";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { documents, listCurl, listJavascript } from "@/lib/docs";
import { BACKEND_URL } from "@/lib/constants";

const icons = {
  plug: Plug,
  template: FileStack,
  message: MessageSquare,
  code: Braces,
  book: Plug,
};

export default function OverviewPage() {
  return (
    <DocArticle slug="overview">
      <div className="mb-9 flex flex-wrap gap-x-5 gap-y-3 border-y py-4 text-[11px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="size-3.5 text-primary" />
          Tenant-scoped access
        </span>
        <span className="flex items-center gap-1.5">
          <Braces className="size-3.5 text-primary" />
          Simple JSON APIs
        </span>
        <span className="flex items-center gap-1.5">
          <Zap className="size-3.5 text-primary" />
          Tracked message delivery
        </span>
      </div>
      <Section id="explore" title="A good place to start">
        <p>
          Connect your business tools, send your first template, or explore the
          API. Everything starts with your tenant.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {documents
            .filter((document) => document.slug !== "overview")
            .map((document) => {
              const Icon = icons[document.icon];
              return (
                <Link
                  href={document.href}
                  key={document.slug}
                  className="group rounded-xl outline-offset-4"
                >
                  <Card className="h-full gap-0 py-5 shadow-none ring-border transition-all group-hover:bg-accent/25 group-hover:ring-primary/30">
                    <CardHeader className="px-5">
                      <div className="mb-5 flex items-center justify-between">
                        <span className="flex size-9 items-center justify-center rounded-lg border border-primary/10 bg-accent text-primary">
                          <Icon className="size-[18px]" strokeWidth={1.6} />
                        </span>
                        <ArrowUpRight className="size-4 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
                      </div>
                      <CardTitle className="text-[14px] font-semibold">
                        {document.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="mt-2 px-5">
                      <CardDescription className="text-[12px] leading-[1.8]">
                        {document.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
        </div>
      </Section>
      <Section id="quickstart" title="Your first API request">
        <p>
          Already have an active tenant and a bearer token? Fetch your saved
          WhatsApp templates to see what you can send.
        </p>
        <RequestExample curl={listCurl} javascript={listJavascript} />
        <p>
          Examples use <code>{BACKEND_URL}</code>. Use your tenant token and set{" "}
          <code>tenantId</code> to your numeric tenant ID. The response includes
          each template’s inputs and linked sender numbers.
        </p>
        <InlineLink href="/docs/integration">
          Set up your integration
        </InlineLink>
      </Section>
      <Section
        id="how-it-works"
        title="From your application to a conversation"
      >
        <div className="my-6 space-y-0">
          {[
            [
              "Connect a tenant",
              "Link a WhatsApp Business account and its sender numbers. Your tenant keeps credentials, templates, and contacts together.",
            ],
            [
              "Choose an approved template",
              "Discover templates, select a language, and fill the required message inputs.",
            ],
            [
              "Send and follow delivery",
              "Send from your backend. AV Bot stores the message and applies delivery updates as Meta receipts arrive.",
            ],
          ].map(([title, text], index) => (
            <div key={title} className="relative flex gap-4 pb-7 last:pb-0">
              {index < 2 && (
                <div className="absolute top-8 bottom-0 left-3.5 border-l border-dashed" />
              )}
              <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/15 bg-accent font-mono text-[11px] text-primary">
                {index + 1}
              </span>
              <div className="pt-0.5">
                <h3 className="mb-1.5 text-[13px] font-medium">{title}</h3>
                <p className="text-[12.5px]! leading-6!">{text}</p>
              </div>
            </div>
          ))}
        </div>
        <Notice title="One shared send allowance" tip>
          Each tenant has 30 outbound send slots per rolling second, shared by
          APIs, campaigns, chat, and automatic replies. Public API calls send
          directly; campaign messages travel through SQS.
        </Notice>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Check className="size-3.5 text-primary" />
          No credentials are needed to read these docs.
        </div>
      </Section>
    </DocArticle>
  );
}
