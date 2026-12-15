import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import Image from "next/image";
import Image from "next/image";

// Final conversion banner and clean structured footer.
export function CtaFooter() {
  return (
    <>
      {/* Conversion CTA band */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-sm sm:px-12">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/20"
          />
          <div className="relative mx-auto max-w-2xl">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Ready to run your next project in one place?
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              Create your free ProLance account in under a minute—whether
              you&apos;re hiring for an upcoming launch or looking for your next
              great client.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/register"
                className={buttonVariants({ size: "lg", className: "px-8" })}
              >
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "px-8",
                })}
              >
                Sign in
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-12 sm:flex-row sm:items-center sm:px-6">
          <div>
            {/* Brand mark */}
            {/* Brand mark */}
            <Link
              href="/"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground hover:opacity-85 transition-opacity"
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground hover:opacity-85 transition-opacity"
            >
              <Image src="/pro.webp" alt="ProLance" width={50} height={50} />
              <span className="hidden sm:inline">Prolance</span>
            </Link>
            <p className="mt-2 text-xs text-muted-foreground">
              Clear proposals, structured contracts, and calm delivery.
            </p>
          </div>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <a
              href="#how-it-works"
              className="hover:text-foreground transition-colors"
            >
            <a
              href="#how-it-works"
              className="hover:text-foreground transition-colors"
            >
              How it works
            </a>
            <a
              href="#why-prolance"
              className="hover:text-foreground transition-colors"
            >
            <a
              href="#why-prolance"
              className="hover:text-foreground transition-colors"
            >
              Why ProLance
            </a>
            <a
              href="#categories"
              className="hover:text-foreground transition-colors"
            >
            <a
              href="#categories"
              className="hover:text-foreground transition-colors"
            >
              Categories
            </a>
            <a href="#faq" className="hover:text-foreground transition-colors">
              FAQ
            </a>
            <Link
              href="/login"
              className="hover:text-foreground transition-colors"
            >
            <Link
              href="/login"
              className="hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="hover:text-foreground transition-colors"
            >
            <Link
              href="/register"
              className="hover:text-foreground transition-colors"
            >
              Register
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
