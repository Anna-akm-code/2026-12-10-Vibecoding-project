import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { submitOpportunityFeedback } from "@/services/engagementRecommendationService";
import type { FeedbackReason } from "@/types/opportunity";
import { FEEDBACK_REASONS } from "@/utils/labels";
import { cn } from "@/lib/utils";

export function NotRelevantDialog({ opportunityId, title, open, onOpenChange }: { opportunityId: string; title: string; open: boolean; onOpenChange: (o: boolean) => void }) {
  const [reason, setReason] = useState<FeedbackReason | null>(null);

  const submit = async () => {
    if (!reason) return;
    await submitOpportunityFeedback(opportunityId, { value: "not-relevant", reason });
    toast.success("Feedback saved. This will help improve future ranking.");
    onOpenChange(false);
    setReason(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Why is this not relevant?</DialogTitle>
          <DialogDescription className="line-clamp-2">“{title}”</DialogDescription>
        </DialogHeader>
        <fieldset>
          <legend className="sr-only">Reason</legend>
          <div className="grid grid-cols-2 gap-2">
            {FEEDBACK_REASONS.map((r) => (
              <label
                key={r.value}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center rounded-lg border px-3 text-sm transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
                  reason === r.value ? "border-navy bg-navy text-navy-foreground" : "border-border hover:border-input",
                )}
              >
                <input type="radio" name="reason" className="sr-only" checked={reason === r.value} onChange={() => setReason(r.value)} />
                {r.label}
              </label>
            ))}
          </div>
        </fieldset>
        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="secondary" onClick={submit} disabled={!reason}>Save feedback</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
