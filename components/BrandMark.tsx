import { MessageSquare } from "lucide-react";
import { ReadinessSignal } from "@/components/ReadinessSignal";

export function BrandMark() {
  return (
    <span className="relative grid h-9 w-9 place-items-center rounded-lg bg-slate-950 text-white">
      <MessageSquare aria-hidden="true" size={19} strokeWidth={2.4} />
      <ReadinessSignal className="absolute -bottom-1 -right-1 h-4 rounded bg-slate-950 px-1 py-0.5" />
    </span>
  );
}
