import { tone } from "@/theme/theme"

/**
 * The Monoline: MM as one unbroken line, three points like a crown, the dot
 * under the middle peak. Two Ms sharing their middle stroke, which is what
 * lets the intro split it. Never redraw, stretch, outline or recolour the line;
 * the dot is the only colour.
 *
 * The stroke scales with the viewBox, so set it per use (docs/brief.md):
 * intro 240px at 1.4, nav 28px at 5, OG 480px at 1.4.
 */
export const MONOLINE_POINTS = "2,70 2,2 31,52 60,2 89,52 118,2 118,70"

export function Monoline({
  size = 28,
  strokeWidth = 5,
  dotRadius,
  color = tone("ink"),
  dotColor = tone("accent"),
  title,
  className,
}: {
  /** Rendered width in px; the height follows at 72/120. */
  size?: number
  strokeWidth?: number
  dotRadius?: number
  color?: string
  dotColor?: string
  /** Gives the mark a name for assistive tech; without it, it is decorative. */
  title?: string
  className?: string
}) {
  return (
    <svg
      viewBox="0 0 120 72"
      width={size}
      height={(size * 72) / 120}
      className={className}
      style={{ overflow: "visible" }}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <polyline
        points={MONOLINE_POINTS}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="60" cy="64" r={dotRadius ?? Math.max(2.2, strokeWidth)} fill={dotColor} />
    </svg>
  )
}
