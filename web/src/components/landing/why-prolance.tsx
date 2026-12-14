import {
  CheckCircle2,
  GitBranch,
  LayoutList,
  ShieldAlert,
  SlidersHorizontal,
  XCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const painPoints = [
  "Proposals scattered across emails and DMs",
  "Confusing file names like final_v3_REAL.zip",
  "No shared view of what is done vs. pending",
  "Awkward back-and-forth when scope drifts",
];

const prolanceWay = [
  "Every proposal compared on scope, price, and timeline",
  "Numbered deliverable versions with clear approval status",
  "A shared contract task board both sides can follow",
  "Structured revision requests and fair dispute review",
];

// Asymmetric bento + before/after contrast showing why teams switch to ProLance.
export function WhyProLance() {
  return (
    <section
      id="why-prolance"
      className="border-y border-border/60 bg-muted/30 py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Why ProLance
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Stop stitching together chat apps, spreadsheets, and email threads.
          </h2>
          <p className="mt-3 text-base text-muted-foreground">
            Most freelance projects don&apos;t fail from a lack of talent—they
            stall when expectations, files, and feedback live in five different
            places.
          </p>
        </div>

        {/* Before vs. After contrast */}
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card className="bg-background/80">
            <CardHeader>
              <CardTitle className="text-base text-muted-foreground">
                The usual patchwork
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {painPoints.map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                  <span className="text-muted-foreground">{point}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-primary/35 bg-card">
            <CardHeader>
              <CardTitle className="text-base text-foreground">
                The ProLance workspace
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {prolanceWay.map((point) => (
                <div key={point} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />
                  <span className="text-foreground">{point}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* 4-card bento capabilities */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
          <Card className="md:col-span-7">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <GitBranch className="h-5 w-5" />
              </div>
              <CardTitle>No more &ldquo;Which version was final?&rdquo;</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Each submission is automatically numbered in order. Clients can
                approve work or request specific revisions, keeping every
                iteration and comment preserved in one clean timeline.
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-5">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <SlidersHorizontal className="h-5 w-5" />
              </div>
              <CardTitle>Side-by-side proposal clarity</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Evaluate every pitch on the same terms—proposed budget, delivery
                window, and approach—then hire with a single confirmation.
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-5">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <LayoutList className="h-5 w-5" />
              </div>
              <CardTitle>Shared contract task boards</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Break active contracts into clear, trackable tasks so both
                client and freelancer always know what&apos;s next.
              </p>
            </CardContent>
          </Card>

          <Card className="md:col-span-7">
            <CardHeader>
              <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ShieldAlert className="h-5 w-5" />
              </div>
              <CardTitle>Protected when things go off-track</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-relaxed text-muted-foreground">
                If a contract hits a dead end, either party can open a formal
                dispute. Platform moderators review the full contract history and
                guide a fair, documented resolution.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
