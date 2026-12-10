import { createFileRoute, Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { Wordmark } from "@/components/brand/Wordmark";

export const Route = createFileRoute("/404")({
  head: () => ({ meta: [{ title: "Page not found — Prosp3ct" }, { name: "description", content: "This page does not exist." }, { property: "og:title", content: "Page not found — Prosp3ct" }, { property: "og:description", content: "This page does not exist." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { name: "robots", content: "noindex" }] }),
  component: () => (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <Wordmark className="mb-8" />
        <h1 className="text-5xl font-semibold tabular">404</h1>
        <p className="mt-3 text-muted-foreground">This page doesn’t exist or has moved.</p>
        <Link to="/" className={buttonVariants({ className: "mt-6" })}>Go home</Link>
      </div>
    </div>
  ),
});
