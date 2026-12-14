"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Audience = "client" | "freelancer";

const workflows: Record<
  Audience,
  {
    ctaLabel: string;
    steps: { number: string; title: string; description: string }[];
  }
> = {
  client: {
    ctaLabel: "Post your first project",
    steps: [
      {
        number: "01",
        title: "Publish a clear brief",
        description:
          "Outline your goals, budget, and deadline in minutes. Save as a draft or publish right away.",
      },
      {
        number: "02",
        title: "Compare proposals",
        description:
          "Review cover letters, timelines, and proposed rates side by side—then hire with one click.",
      },
      {
        number: "03",
        title: "Track shared tasks",
        description:
          "Follow progress inside your contract workspace as tasks move from To Do to Done.",
      },
      {
        number: "04",
        title: "Approve & leave a review",
        description:
          "Request revisions or approve deliverables cleanly, then rate your experience.",
      },
    ],
  },
  freelancer: {
    ctaLabel: "Create your talent profile",
    steps: [
      {
        number: "01",
        title: "Showcase your proof",
        description:
          "Highlight your core skills, bio, and past portfolio work so clients can trust your craft.",
      },
      {
        number: "02",
        title: "Pitch with clarity",
        description:
          "Discover open projects that match your expertise and send focused, competitive proposals.",
      },
      {
        number: "03",
        title: "Deliver version by version",
        description:
          "Organize contract tasks and submit clean, numbered deliverables for client review.",
      },
      {
        number: "04",
        title: "Build lasting reputation",
        description:
          "Earn verified client reviews that strengthen your profile for bigger future contracts.",
      },
    ],
  },
};

// Interactive Client vs. Freelancer 4-step workflow guide.
export function HowItWorks() {
  const [audience, setAudience] = useState<Audience>("client");
  const current = workflows[audience];

  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            How it works
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            One structured flow, tailored to your side of the table.
          </h2>
        </div>

        {/* Audience switcher */}
        <div
          role="tablist"
          aria-label="Choose role workflow"
          className="inline-flex rounded-xl border border-border bg-muted p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={audience === "client"}
            onClick={() => setAudience("client")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer",
              audience === "client"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            For Clients
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={audience === "freelancer"}
            onClick={() => setAudience("freelancer")}
            className={cn(
              "rounded-lg px-4 py-2 text-sm font-medium transition-all cursor-pointer",
              audience === "freelancer"
                ? "bg-background text-foreground shadow-2xs"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            For Freelancers
          </button>
        </div>
      </div>

      {/* 4-step cards */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {current.steps.map((step) => (
          <div
            key={step.number}
            className="flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
          >
            <div>
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold text-foreground">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {step.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Contextual CTA */}
      <div className="mt-10 flex justify-center sm:justify-start">
        <Link href="/register" className={buttonVariants({ size: "lg" })}>
          {current.ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
