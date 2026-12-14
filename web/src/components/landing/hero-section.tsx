"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileCheck2,
  ListTodo,
  Sparkles,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type PreviewTab = "proposals" | "tasks" | "deliverables";

const previewTabs: { id: PreviewTab; label: string; icon: typeof Users }[] = [
  { id: "proposals", label: "Proposals", icon: Users },
  { id: "tasks", label: "Contract Tasks", icon: ListTodo },
  { id: "deliverables", label: "Deliverables", icon: FileCheck2 },
];

// Asymmetric split hero with an interactive product workflow preview.
export function HeroSection() {
  const [activeTab, setActiveTab] = useState<PreviewTab>("proposals");

  return (
    <section className="relative overflow-hidden border-b border-border/60">
      {/* Subtle ambient background tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 h-96 bg-gradient-to-b from-primary/8 via-accent/20 to-transparent blur-3xl"
      />

      <div className="relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-12 lg:gap-10">
        {/* Left column: positioning & primary CTAs */}
        <div className="lg:col-span-6">
          <Badge variant="secondary" className="mb-6 px-3 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Built for clear agreements and calm delivery
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-[3.35rem] lg:leading-[1.1]">
            From first proposal to final sign-off—
            <span className="text-primary">without the chaos.</span>
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Publish your project brief, compare tailored proposals side by side,
            and manage every task and deliverable in one shared workspace—from
            kickoff to final review.
          </p>

          {/* Dual-intent CTAs */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/register"
              className={buttonVariants({ size: "lg", className: "px-7" })}
            >
              Start hiring
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "px-7",
              })}
            >
              Find freelance work
            </Link>
          </div>

          {/* Grounded micro-assurances */}
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              Structured project briefs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              Versioned deliverable reviews
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-success" />
              Two-way verified ratings
            </span>
          </div>
        </div>

        {/* Right column: interactive workspace preview */}
        <div className="lg:col-span-6">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-lg sm:p-5">
            {/* Mock workspace header */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Sample Workspace · Brand &amp; Web Redesign
                </p>
                <p className="text-sm font-semibold text-foreground">
                  E-Commerce Storefront Refresh
                </p>
              </div>
              <Badge variant="success">Active Contract</Badge>
            </div>

            {/* Interactive preview tab bar */}
            <div
              role="tablist"
              aria-label="Workspace preview tabs"
              className="mt-3.5 grid grid-cols-3 gap-1.5 rounded-lg bg-muted p-1"
            >
              {previewTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-all cursor-pointer",
                      isActive
                        ? "bg-background text-foreground shadow-2xs"
                        : "text-muted-foreground hover:text-foreground"
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Tab content */}
            <div className="mt-4 min-h-[240px]">
              {activeTab === "proposals" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-primary/35 bg-accent/30 p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Selamawit T. · Senior Product Designer
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Full design system, responsive storefront screens, and
                          interactive prototype.
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-foreground">
                        $1,800
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        14 days delivery
                      </span>
                      <span className="rounded-md bg-primary px-2.5 py-1 font-medium text-primary-foreground">
                        Accept &amp; Start Contract
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Dawit K. · UI/UX Specialist
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Homepage + checkout redesign with 2 rounds of
                          revisions included.
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-bold text-foreground">
                        $1,450
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        10 days delivery
                      </span>
                      <span>Pending review</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "tasks" && (
                <div className="space-y-2.5">
                  {[
                    {
                      title: "Audit current checkout friction",
                      status: "Done",
                      badge: "success" as const,
                    },
                    {
                      title: "Wireframes for product & cart views",
                      status: "Done",
                      badge: "success" as const,
                    },
                    {
                      title: "High-fidelity mobile & desktop screens",
                      status: "In Progress",
                      badge: "warning" as const,
                    },
                    {
                      title: "Design handoff & component specs",
                      status: "To Do",
                      badge: "secondary" as const,
                    },
                  ].map((task) => (
                    <div
                      key={task.title}
                      className="flex items-center justify-between rounded-lg border border-border bg-background px-3.5 py-2.5"
                    >
                      <span className="text-xs font-medium text-foreground sm:text-sm">
                        {task.title}
                      </span>
                      <Badge variant={task.badge}>{task.status}</Badge>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "deliverables" && (
                <div className="space-y-3">
                  <div className="rounded-xl border border-success/35 bg-success/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">
                        Version 2 · Final Storefront Screens
                      </span>
                      <Badge variant="success">Approved</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Updated cart drawer spacing and mobile typography as
                      requested. Ready for final sign-off.
                    </p>
                  </div>

                  <div className="rounded-xl border border-border bg-background p-3.5 opacity-80">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-foreground">
                        Version 1 · Initial Design Draft
                      </span>
                      <Badge variant="warning">Revision Requested</Badge>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      Client feedback: &ldquo;Love the hero layout—let&apos;s
                      tighten the mobile cart summary.&rdquo;
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
