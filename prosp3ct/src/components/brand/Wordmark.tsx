import { cn } from "@/lib/utils";

/** The brand is always written "Prosp3ct", with the 3 highlighted. */
export function Wordmark({ className, size = "md" }: { className?: string; size?: "sm" | "md" | "lg" }) {
  const text = size === "lg" ? "text-2xl" : size === "sm" ? "text-base" : "text-lg";
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight text-navy", text, className)}>
      <span aria-hidden className="relative grid size-7 place-items-center rounded-lg bg-navy text-[15px] font-bold text-coral">
        3
        <span className="absolute right-1 top-1 size-1 rounded-full bg-coral" />
      </span>
      <span>
        Prosp<span className="text-coral">3</span>ct
      </span>
    </span>
  );
}
