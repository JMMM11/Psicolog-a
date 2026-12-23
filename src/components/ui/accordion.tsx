"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "./cn";

export interface AccordionItem { question: string; answer: ReactNode }

export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  return (
    <AccordionPrimitive.Root type="single" collapsible defaultValue={items[0]?.question ?? ""} className={cn("divide-y divide-linen border-y border-linen", className)}>
      {items.map(({ question, answer }) => (
        <AccordionPrimitive.Item key={question} value={question} data-landing-reveal>
          <AccordionPrimitive.Header asChild>
            <h3 className="font-sans text-base">
              <AccordionPrimitive.Trigger className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-4 py-4 text-left font-medium leading-snug text-ink transition-colors duration-200 hover:text-navy-700 data-[state=open]:text-navy-700 sm:py-6 sm:text-lg">
                <span>{question}</span>
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-navy-50 text-navy-700 transition-colors duration-200 group-hover:bg-navy-100 group-data-[state=open]:bg-navy-700 group-data-[state=open]:text-white">
                  <Plus className="size-4 transition-transform duration-200 ease-out group-data-[state=open]:rotate-45" />
                </span>
              </AccordionPrimitive.Trigger>
            </h3>
          </AccordionPrimitive.Header>
          <AccordionPrimitive.Content className="overflow-hidden motion-safe:data-[state=open]:animate-[faq-expand_240ms_ease-out] motion-safe:data-[state=closed]:animate-[faq-collapse_200ms_ease-out]">
            <div className="pb-6 sm:pr-8">
              <div className="landing-copy text-muted">{answer}</div>
            </div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
