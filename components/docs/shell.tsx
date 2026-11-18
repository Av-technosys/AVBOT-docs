"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Braces,
  FileStack,
  MessageSquare,
  Plug,
  SquareTerminal,
} from "lucide-react";
import { documents } from "@/lib/docs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DocsSearch } from "@/components/docs/search";

const icons = {
  book: BookOpen,
  plug: Plug,
  template: FileStack,
  message: MessageSquare,
  code: Braces,
};

function DocumentationSidebar() {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  return (
    <Sidebar collapsible="offcanvas" className="border-r border-border/70">
      <SidebarHeader className="h-[73px] justify-center px-6">
        <Link
          href="/docs"
          onClick={() => setOpenMobile(false)}
          className="flex items-center gap-2.5"
          aria-label="AV Bot documentation home"
        >
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <MessageSquare className="size-[18px]" strokeWidth={2.1} />
          </span>
          <span className="text-[18px] font-semibold tracking-[-0.8px]">
            av<span className="font-normal">bot</span>
            <span className="ml-2.5 border-l pl-2.5 text-[10px] font-medium tracking-[1.8px] text-muted-foreground">
              DOCS
            </span>
          </span>
        </Link>
      </SidebarHeader>
      <SidebarContent className="gap-4 px-3 pt-8">
        {["Start building", "Core concepts", "API reference"].map((group) => (
          <SidebarGroup key={group} className="p-0">
            <SidebarGroupLabel className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-muted-foreground/80">
              {group}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {documents
                  .filter((document) => document.group === group)
                  .map((document) => {
                    const Icon = icons[document.icon];
                    return (
                      <SidebarMenuItem key={document.href}>
                        <SidebarMenuButton
                          isActive={pathname === document.href}
                          render={
                            <Link
                              href={document.href}
                              onClick={() => setOpenMobile(false)}
                              aria-current={
                                pathname === document.href ? "page" : undefined
                              }
                            />
                          }
                          className="h-10 gap-3 rounded-lg px-3 text-[13px] text-muted-foreground data-active:bg-sidebar-accent data-active:font-medium data-active:text-primary"
                        >
                          <Icon className="size-4" />
                          <span>{document.title}</span>
                          {document.slug === "external-apis" && (
                            <span className="ml-auto font-mono text-[9px] opacity-70">
                              REST
                            </span>
                          )}
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        <SidebarSeparator className="mx-3 w-auto" />
        <SidebarGroup className="p-0">
          <SidebarGroupLabel className="px-3 text-[10px] font-semibold uppercase tracking-[1.5px] text-muted-foreground/80">
            Endpoints
          </SidebarGroupLabel>
          <SidebarMenu className="mt-2">
            {[
              { title: "List templates", id: "list-templates" },
              { title: "Send a message", id: "send-message" },
            ].map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  render={
                    <Link
                      href={`/docs/external-apis#${item.id}`}
                      onClick={() => setOpenMobile(false)}
                    />
                  }
                  className="h-9 px-3 text-xs text-muted-foreground"
                >
                  <span className="font-mono text-[9px] font-semibold text-primary">
                    POST
                  </span>
                  <span>{item.title}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="gap-4 px-6 py-6">
        <div className="rounded-lg border bg-background p-3">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-medium">
            <SquareTerminal className="size-3.5 text-primary" />
            One tenant. One connection.
          </div>
          <p className="text-[11px] leading-5 text-muted-foreground">
            Your systems, connected through conversations.
          </p>
        </div>
        <div className="flex items-center justify-between text-[10px] text-muted-foreground">
          <span>AV Bot documentation</span>
          <Badge
            variant="outline"
            className="h-5 rounded-md px-1.5 font-mono text-[9px]"
          >
            v1.0
          </Badge>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

export function DocsShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const current = documents.find((document) => document.href === pathname);
  return (
    <TooltipProvider>
      <SidebarProvider
        style={{ "--sidebar-width": "15.5rem" } as React.CSSProperties}
      >
        <a
          href="#main-content"
          className="sr-only fixed top-2 left-2 z-[100] rounded bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only"
        >
          Skip to content
        </a>
        <DocumentationSidebar />
        <SidebarInset className="min-w-0">
          <header className="sticky top-0 z-30 flex h-[73px] shrink-0 items-center justify-between gap-4 border-b border-border/70 bg-background/95 px-5 backdrop-blur-md sm:px-9 lg:px-12">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="-ml-2 text-muted-foreground" />
              <span className="hidden h-4 border-l sm:block" />
              <Breadcrumb>
                <BreadcrumbList>
                  <BreadcrumbItem>
                    <BreadcrumbLink
                      render={<Link href="/docs" />}
                      className="text-xs"
                    >
                      Docs
                    </BreadcrumbLink>
                  </BreadcrumbItem>
                  <BreadcrumbSeparator />
                  <BreadcrumbItem>
                    <BreadcrumbPage className="text-xs">
                      {current?.title ?? "Documentation"}
                    </BreadcrumbPage>
                  </BreadcrumbItem>
                </BreadcrumbList>
              </Breadcrumb>
            </div>
            <div className="flex items-center gap-4">
              <DocsSearch />
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={<Link href="/docs/external-apis" />}
                className="hidden gap-1.5 text-xs md:inline-flex"
              >
                API reference
                <ArrowUpRight className="size-3.5" />
              </Button>
            </div>
          </header>
          <div id="main-content" className="min-w-0 flex-1">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  );
}
