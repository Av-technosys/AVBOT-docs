"use client";

import { useEffect, useState } from "react";
import { List, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function TableOfContents({
  sections,
}: {
  sections: readonly { id: string; title: string }[];
}) {
  const [active, setActive] = useState(sections[0]?.id);
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0 },
    );
    sections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sections]);
  return (
    <aside className="hidden xl:block">
      <div className="sticky top-[117px]">
        <p className="mb-4 flex items-center gap-2 text-[11px] font-medium">
          <List className="size-3.5 text-muted-foreground" />
          On this page
        </p>
        <nav aria-label="On this page" className="space-y-1 border-l">
          {sections.map((section) => (
            <Button
              key={section.id}
              variant="ghost"
              nativeButton={false}
              render={
                <a
                  href={`#${section.id}`}
                  onClick={() => setActive(section.id)}
                />
              }
              aria-current={active === section.id ? "location" : undefined}
              className={cn(
                "-ml-px h-auto min-h-8 w-full justify-start rounded-none border-l border-transparent px-3 py-2 text-left text-[11px] leading-5 font-normal whitespace-normal text-muted-foreground hover:bg-transparent hover:text-primary",
                active === section.id && "border-l-primary text-primary",
              )}
            >
              {section.title}
            </Button>
          ))}
        </nav>
        <Separator className="my-6" />
        <Button
          variant="ghost"
          nativeButton={false}
          render={<Link href="/docs/external-apis" />}
          className="h-auto justify-start p-0 text-[11px] text-muted-foreground"
        >
          Explore the API
          <ArrowUpRight className="size-3" />
        </Button>
        <p className="mt-2 text-[10px] leading-5 text-muted-foreground/75">
          Simple endpoints. Connected conversations.
        </p>
      </div>
    </aside>
  );
}
