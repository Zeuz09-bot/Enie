"use client";

import { useState } from "react";
import { Ruler, X } from "lucide-react";

interface SizeGuideModalProps {
  defaultTab?: "men" | "women";
}

const MEN_SIZES = [
  { size: "XS", chest: "34-36", waist: "28-30" },
  { size: "S", chest: "36-38", waist: "30-32" },
  { size: "M", chest: "38-40", waist: "32-34" },
  { size: "L", chest: "40-42", waist: "34-36" },
  { size: "XL", chest: "42-44", waist: "36-38" },
  { size: "XXL", chest: "44-46", waist: "38-40" },
];

const WOMEN_SIZES = [
  { size: "XS", bust: "31-32", waist: "24-25", hip: "34-35" },
  { size: "S", bust: "33-34", waist: "26-27", hip: "36-37" },
  { size: "M", bust: "35-36", waist: "28-29", hip: "38-39" },
  { size: "L", bust: "37-39", waist: "30-32", hip: "40-42" },
  { size: "XL", bust: "40-42", waist: "33-35", hip: "43-45" },
  { size: "XXL", bust: "43-45", waist: "36-38", hip: "46-48" },
];

export function SizeGuideModal({ defaultTab = "men" }: SizeGuideModalProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"men" | "women">(defaultTab);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-1.5 text-xs font-medium text-accent underline underline-offset-4 hover:text-accent-hover"
      >
        <Ruler className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span>Size Guide</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Size Guide"
        >
          <div className="w-full max-w-lg rounded-card border border-border bg-surface p-6 text-ink">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h2 className="text-lg font-bold uppercase tracking-wide">Size Guide (Inches)</h2>
              <button
                type="button"
                aria-label="Close size guide"
                onClick={() => setOpen(false)}
                className="flex h-11 w-11 items-center justify-center text-muted hover:text-ink"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 flex gap-2" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "men"}
                onClick={() => setTab("men")}
                className={`h-8 rounded-full px-4 text-xs font-semibold uppercase ${
                  tab === "men" ? "bg-accent text-ink-dark" : "border border-border text-muted"
                }`}
              >
                Men&apos;s Fit
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "women"}
                onClick={() => setTab("women")}
                className={`h-8 rounded-full px-4 text-xs font-semibold uppercase ${
                  tab === "women" ? "bg-accent text-ink-dark" : "border border-border text-muted"
                }`}
              >
                Women&apos;s Fit
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              {tab === "men" ? (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-muted">
                    <tr>
                      <th className="py-2">Size</th>
                      <th className="py-2">Chest</th>
                      <th className="py-2">Waist</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {MEN_SIZES.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 font-semibold text-accent">{row.size}</td>
                        <td className="py-2">{row.chest}&quot;</td>
                        <td className="py-2">{row.waist}&quot;</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-border text-muted">
                    <tr>
                      <th className="py-2">Size</th>
                      <th className="py-2">Bust</th>
                      <th className="py-2">Waist</th>
                      <th className="py-2">Hip</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {WOMEN_SIZES.map((row) => (
                      <tr key={row.size}>
                        <td className="py-2 font-semibold text-accent">{row.size}</td>
                        <td className="py-2">{row.bust}&quot;</td>
                        <td className="py-2">{row.waist}&quot;</td>
                        <td className="py-2">{row.hip}&quot;</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <p className="mt-4 text-[11px] text-muted">
              PLACEHOLDER: Confirm exact garment measurements before launch. Need fit help? Message
              us on WhatsApp before ordering.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
