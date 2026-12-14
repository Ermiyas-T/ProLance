import { FileCheck2, Handshake, Scale, Star } from "lucide-react";

const pillars = [
  {
    icon: Handshake,
    title: "Instant contract kickoff",
    description:
      "Accepting a proposal launches your contract and automatically closes competing bids.",
  },
  {
    icon: FileCheck2,
    title: "Versioned deliverables",
    description:
      "Every revision is logged in order, so feedback and final files never get buried.",
  },
  {
    icon: Star,
    title: "Two-way reputation",
    description:
      "Both clients and freelancers leave verified reviews after a contract wraps up.",
  },
  {
    icon: Scale,
    title: "Fair dispute support",
    description:
      "If expectations ever drift, neutral reviewers step in with a clear resolution path.",
  },
];

// Grounded 4-pillar capability strip directly below the hero.
export function TrustStrip() {
  return (
    <section className="border-b border-border/60 bg-muted/40">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  {item.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
