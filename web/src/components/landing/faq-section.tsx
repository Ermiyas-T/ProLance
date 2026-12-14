"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    question: "How does hiring from proposals work?",
    answer:
      "Once your project is published, freelancers submit proposals with their proposed price, delivery timeline, and approach. When you accept the proposal that fits best, ProLance starts your contract immediately and automatically closes out the remaining bids.",
  },
  {
    question: "What happens if a deliverable needs changes?",
    answer:
      "You can request a revision directly on the submitted deliverable with clear notes. When the freelancer submits an updated version, ProLance tracks it as a new numbered version so you never lose the earlier draft or feedback.",
  },
  {
    question: "Can both clients and freelancers track task progress?",
    answer:
      "Yes. Every active contract includes a shared task workspace where work moves through To Do, In Progress, and Done—giving both sides clear visibility without constant status-check messages.",
  },
  {
    question: "What if there is a disagreement on a contract?",
    answer:
      "Either participant can open a dispute inside the contract. Neutral platform moderators review the project brief, task history, and submitted deliverables to guide a fair resolution.",
  },
  {
    question: "How do reviews work after a project finishes?",
    answer:
      "Once a contract is completed, both the client and the freelancer can leave a rating and written review. This two-way system helps great clients and reliable freelancers stand out.",
  },
];

// Accessible FAQ accordion addressing real pre-signup questions.
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="border-t border-border/60 bg-muted/25 py-20"
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            FAQ
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Common questions, straight answers.
          </h2>
        </div>

        <div className="mt-10 divide-y divide-border rounded-2xl border border-border bg-card">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question} className="px-6 py-4">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 py-1 text-left cursor-pointer"
                >
                  <span className="text-sm font-semibold text-foreground sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                      isOpen && "rotate-180 text-foreground"
                    )}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2.5 pr-6 text-sm leading-relaxed text-muted-foreground">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
