import { tone } from "@/theme/theme"

/**
 * The seam split, for the main buttons (docs/brief.md, Buttons): the intro's
 * curtains in miniature. On hover a hairline seam grows up the middle, the
 * button's two halves part like the Ms of the logo, and the inverse button
 * underneath shows, its label rising from the seam.
 *
 * Plain CSS: the button carries `seam(variant)` in its styles and
 * `<SeamLabel>` as its content. The halves are clipped and moved with
 * translate3d, physical on purpose: the Arabic style cache flips translateX
 * but neither clip-path nor translate3d, and the split is symmetric anyway.
 */
export function SeamLabel({ children }: { children: string }) {
  return (
    <>
      <span className="seam-text">{children}</span>
      <span className="seam-half seam-start" aria-hidden><span>{children}</span></span>
      <span className="seam-half seam-end" aria-hidden><span>{children}</span></span>
      <span className="seam-line" aria-hidden />
    </>
  )
}

const EXPO = "cubic-bezier(0.87, 0, 0.13, 1)"   // expo.inOut
const OUT = "cubic-bezier(0.16, 1, 0.3, 1)"     // expo.out

/** `fill`: an accent button that opens onto ink. `outline`: a hairline
 *  button that opens onto the accent, with the seam in the accent. */
export function seam(variant: "fill" | "outline") {
  const [face, faceInk, under, underInk, line] = variant === "fill"
    ? [tone("accent"), tone("onAccent"), tone("ink"), tone("bg"), tone("ink")]
    : [tone("bg"), tone("ink"), tone("accent"), tone("onAccent"), tone("accent")]

  const open = {
    "&::before": { inset: 0 },
    "& .seam-line": { transform: "scaleY(1)", opacity: 0, transition: `transform 200ms ${OUT}, opacity 160ms linear 360ms` },
    "& .seam-start": { transform: "translate3d(-51%, 0, 0)", transition: `transform 560ms ${EXPO} 140ms` },
    "& .seam-end": { transform: "translate3d(51%, 0, 0)", transition: `transform 560ms ${EXPO} 140ms` },
    "& .seam-text": { clipPath: "inset(0 0 0 0)", transform: "none", transition: `clip-path 520ms ${EXPO} 160ms, transform 520ms ${EXPO} 160ms` },
  }

  return {
    position: "relative" as const, overflow: "hidden", isolation: "isolate" as const,
    justifyContent: "center", background: "transparent", color: underInk, border: "none",

    // The inverse ground. Held 1px inside the edge until the button opens,
    // or it bleeds through the antialiased rim of the resting halves.
    "&::before": { content: '""', position: "absolute", inset: 1, zIndex: -1, background: under },

    // The inverse label, in the flow (it sizes the button), hidden until it
    // rises out of the seam.
    "& .seam-text": {
      display: "inline-block", clipPath: "inset(0 50% 0 50%)", transform: "translate3d(0, 40%, 0)",
      transition: `clip-path 360ms ${EXPO}, transform 360ms ${EXPO}`,
    },
    // The two halves of the resting button, overlapping by 2px so no seam
    // shows through at rest.
    "& .seam-half": {
      position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: face, color: faceInk, pointerEvents: "none",
      border: variant === "outline" ? `1px solid ${tone("ink")}` : "none",
      transition: `transform 380ms ${EXPO}`,
    },
    "& .seam-start": { clipPath: "inset(0 calc(50% - 1px) 0 0)" },
    "& .seam-end": { clipPath: "inset(0 0 0 calc(50% - 1px))" },
    "& .seam-line": {
      position: "absolute", top: 0, bottom: 0, left: "50%", width: 1, marginLeft: -0.5, zIndex: 1,
      background: line, transform: "scaleY(0)", transformOrigin: "50% 100%", pointerEvents: "none",
      // Closing: stay hidden while the halves meet, then reset unseen.
      transition: "transform 0s linear 400ms, opacity 0s linear 400ms",
    },

    "@media (hover: hover)": { "&:hover:not(:disabled)": open },
    "&:focus-visible": open,
    "&:active:not(:disabled)": open,

    // Reduced motion: the halves fade instead of parting.
    "@media (prefers-reduced-motion: reduce)": {
      "& .seam-line": { display: "none" },
      "& .seam-text, & .seam-half, &:hover .seam-text, &:hover .seam-half, &:focus-visible .seam-text, &:focus-visible .seam-half, &:active .seam-text, &:active .seam-half": {
        transform: "none", clipPath: "none", transition: "opacity 200ms linear",
      },
      "& .seam-start": { clipPath: "inset(0 calc(50% - 1px) 0 0)" },
      "& .seam-end": { clipPath: "inset(0 0 0 calc(50% - 1px))" },
      "&:hover:not(:disabled) .seam-half, &:focus-visible .seam-half, &:active:not(:disabled) .seam-half": { opacity: 0 },
    },
  }
}
