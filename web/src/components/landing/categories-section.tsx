import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Code2,
  Film,
  Megaphone,
  Palette,
  PenTool,
} from "lucide-react";

const categories = [
  {
    icon: Palette,
    name: "Product & UI Design",
    examples: "Design systems, web & mobile interfaces, interactive prototypes",
  },
  {
    icon: Code2,
    name: "Web & App Development",
    examples: "Custom storefronts, business dashboards, responsive web apps",
  },
  {
    icon: PenTool,
    name: "Brand & Copywriting",
    examples: "Launch messaging, landing copy, brand guidelines, pitch decks",
  },
  {
    icon: BarChart3,
    name: "Data & Analytics",
    examples: "Reporting workflows, customer insights, financial modeling",
  },
  {
    icon: Film,
    name: "Video & Motion",
    examples: "Product explainers, social cutdowns, launch animations",
  },
  {
    icon: Megaphone,
    name: "Growth & Strategy",
    examples: "Go-to-market audits, campaign planning, conversion reviews",
  },
];

// Curated discipline grid linking into /register.
export function CategoriesSection() {
  return (
    <section id="categories" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Categories
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Talent across every stage of your project.
          </h2>
        </div>
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          Explore open projects
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.name}
              href="/register"
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">
                  {cat.name}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {cat.examples}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
