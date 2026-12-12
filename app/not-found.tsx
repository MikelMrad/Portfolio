import Link from "next/link"

/** Outside any locale (see app/layout.tsx), so it brings its own document. */
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", background: "#0B0B0B", color: "#ECE7DF", fontFamily: "system-ui, sans-serif" }}>
        <Link href="/" style={{ color: "inherit" }}>Page not found. Back home</Link>
      </body>
    </html>
  )
}
