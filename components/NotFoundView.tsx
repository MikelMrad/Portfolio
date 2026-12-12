"use client"
import { styled } from "@mui/material/styles"
import { Link } from "@/i18n/navigation"
import { LAYOUT, TYPE, tone, DESKTOP } from "@/theme/theme"

export function NotFoundView({ title, back }: { title: string; back: string }) {
  return (
    <Wrap>
      <Title>{title}</Title>
      <Back href="/">{back}</Back>
    </Wrap>
  )
}

const Wrap = styled("section")({
  minHeight: "100svh", display: "flex", flexDirection: "column", justifyContent: "center", gap: 32,
  paddingInline: LAYOUT.margin.mobile,
  [DESKTOP]: { paddingInline: LAYOUT.margin.desktop },
})

const Title = styled("h1")({ ...TYPE.h2, margin: 0 })

const Back = styled(Link)({
  ...TYPE.label,
  alignSelf: "flex-start", minHeight: 44, display: "inline-flex", alignItems: "center",
  borderBottom: `1px solid ${tone("ink")}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})
