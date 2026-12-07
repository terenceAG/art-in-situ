import { cn } from "@/lib/utils";
import {
  IN_SITU_UNAVAILABLE_TITLE,
  inSituUnavailableReason,
} from "@/lib/in-situ-availability";

export function InSituUnavailableNotice({
  className,
  tone = "default",
}: {
  className?: string;
  tone?: "default" | "inverse";
}) {
  const inverse = tone === "inverse";
  return (
    <p className={cn("text-sm", className)} role="status">
      <span
        className={cn(
          "block font-medium",
          inverse ? "text-white" : "text-foreground",
        )}
      >
        {IN_SITU_UNAVAILABLE_TITLE}
      </span>
      <span className={inverse ? "text-white/80" : "text-muted-foreground"}>
        {inSituUnavailableReason()}
      </span>
    </p>
  );
}
