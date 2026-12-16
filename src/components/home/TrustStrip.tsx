import { MessageCircle, RotateCcw, Sparkles, Truck } from "lucide-react";
import { BRAND } from "@/lib/constants";

const TRUST_ITEMS = [
  {
    icon: MessageCircle,
    title: "Order on WhatsApp",
    subtitle: "We reply fast",
  },
  {
    icon: Sparkles,
    title: "Made with Care",
    subtitle: "For him and for her",
  },
  {
    icon: Truck,
    title: "Nationwide Delivery",
    subtitle: "Tracked dispatch",
  },
  {
    icon: RotateCcw,
    title: `${BRAND.returnWindow} Returns`,
    subtitle: "Easy exchanges",
  },
] as const;

export function TrustStrip() {
  return (
    <section
      aria-label="Store promises"
      className="w-full border-y border-border bg-canvas py-3 md:h-[50px] md:py-0"
    >
      <div className="mx-auto grid h-full max-w-container grid-cols-2 gap-3 px-4 md:grid-cols-4 md:gap-0 lg:px-0">
        {TRUST_ITEMS.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="relative flex items-center gap-3 md:justify-center">
              {idx > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 hidden h-[22px] w-px bg-accent md:block"
                />
              )}
              <Icon className="h-7 w-7 shrink-0 text-accent" strokeWidth={1.5} aria-hidden="true" />
              <div className="leading-tight">
                <p className="text-[11px] font-bold text-ink">{item.title}</p>
                <p className="text-[11px] text-muted">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
