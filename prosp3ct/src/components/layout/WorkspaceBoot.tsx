import { useEffect } from "react";
import { toast } from "sonner";
import { hydrateWorkspace, useWorkspace } from "@/services/workspaceStore";
import { onStorageFailure } from "@/services/storageService";

/** Loads saved state after hydration and keeps theme/density classes in sync. */
export function WorkspaceBoot() {
  const { preferences, hydrated } = useWorkspace();

  useEffect(() => {
    const off = onStorageFailure(() =>
      toast.error("This browser prevented local saving. You can continue, but progress may not remain after refresh."),
    );
    hydrateWorkspace();
    return off;
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const apply = () => {
      const dark =
        preferences.theme === "dark" ||
        (preferences.theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
      root.classList.toggle("dark", dark);
    };
    apply();
    root.classList.toggle("density-compact", preferences.density === "compact");
    if (preferences.theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [hydrated, preferences.theme, preferences.density]);

  return null;
}
