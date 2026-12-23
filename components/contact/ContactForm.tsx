"use client"
import { SeamLabel, seam } from "@/components/ui/seam"
import { useId, useState, type FormEvent } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { Decode } from "@/components/ui/Decode"
import { SITE } from "@/content/site"
import { PROJECT_TYPES, pickProjectType, useProjectType } from "./projectType"
import { DESKTOP, EASE, LAYOUT, PHONE, TYPE, tone } from "@/theme/theme"

type Status = "idle" | "sending" | "sent" | "error"

/**
 * The contact form, sent with EmailJS (the same service, template and
 * variables as the old site, so the existing EmailJS template still works).
 * Keys come from NEXT_PUBLIC_EMAILJS_SERVICE_ID, _TEMPLATE_ID and _PUBLIC_KEY:
 * set them in Vercel, and in .env.local to send from a dev machine.
 *
 * The SDK is imported on submit, not on load: only someone who presses Send
 * ever needs it, so it stays out of every page's initial bundle.
 */
export function ContactForm() {
  const t = useTranslations("contact.form")
  const id = useId()
  const [status, setStatus] = useState<Status>("idle")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("")
  const type = useProjectType()
  const [trap, setTrap] = useState("")

  /** The same message, from the visitor's own WhatsApp: here, that is where
   *  most people would rather talk. Works with whatever is filled in. */
  const whatsapp = `${SITE.whatsapp}?text=${encodeURIComponent([type && t(`types.${type}`), message, name].filter(Boolean).join("\n\n"))}`

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    // Filled only by bots: thank them and send nothing.
    if (trap) { setStatus("sent"); return }
    setStatus("sending")
    try {
      const { default: emailjs } = await import("@emailjs/browser")
      await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "",
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "",
        // The type rides at the top of the message: the template only knows
        // these four variables.
        { name, email, message: type ? `Project type: ${type}\n\n${message}` : message, title: "Portfolio Contact" },
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "" },
      )
      setStatus("sent")
      setName(""); setEmail(""); setMessage(""); pickProjectType(null)
    } catch {
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <Done role="status">
        <Received>{t("received")}</Received>
        <Note>{t("reply")}</Note>
      </Done>
    )
  }

  const busy = status === "sending"
  return (
    <Form onSubmit={submit} aria-labelledby={`${id}-title`}>
      <Title id={`${id}-title`}>{t("title")}</Title>
      <Types>
        <Legend>{t("type")}</Legend>
        <Chips>
          {PROJECT_TYPES.map((key) => (
            <Chip key={key}>
              <input type="radio" name={`${id}-type`} value={key} checked={type === key} disabled={busy} onChange={() => pickProjectType(key)} />
              <span>{t(`types.${key}`)}</span>
            </Chip>
          ))}
        </Chips>
      </Types>
      <Pair>
        <Field>
          <Label htmlFor={`${id}-name`}>{t("name")}</Label>
          <Input id={`${id}-name`} name="name" autoComplete="name" required disabled={busy} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field>
          <Label htmlFor={`${id}-email`}>{t("email")}</Label>
          {/* An address reads left to right, but only once there is one: an
              empty LTR field would push the caret to the wrong side in Arabic. */}
          <Input id={`${id}-email`} name="email" type="email" autoComplete="email" required disabled={busy}
            dir={email ? "ltr" : undefined} value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
      </Pair>
      <Field>
        <Label htmlFor={`${id}-message`}>{t("message")}</Label>
        <Textarea id={`${id}-message`} name="message" rows={4} required disabled={busy} value={message} onChange={(e) => setMessage(e.target.value)} />
      </Field>
      {/* Honeypot: off screen and out of the tab order. */}
      <Trap aria-hidden="true" tabIndex={-1} autoComplete="off" name="website" value={trap} onChange={(e) => setTrap(e.target.value)} />
      <Row>
        <Send type="submit" disabled={busy}><SeamLabel>{busy ? t("sending") : t("send")}</SeamLabel></Send>
        <Whatsapp href={whatsapp} target="_blank" rel="noopener noreferrer"><Decode>{t("whatsapp")}</Decode></Whatsapp>
        <Error aria-live="polite">{status === "error" ? t("error") : ""}</Error>
      </Row>
    </Form>
  )
}

const Form = styled("form")({
  width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", gap: 28, textAlign: "start",
})

// Names the form; not a heading, so the outline never skips a level.
const Title = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Pair = styled("div")({
  display: "grid", gap: 24,
  [DESKTOP]: { gridTemplateColumns: "1fr 1fr" },
})

const Types = styled("fieldset")({ border: 0, margin: 0, padding: 0, minWidth: 0 })

const Legend = styled("legend")({ ...TYPE.label, padding: 0, marginBottom: 12, color: tone("inkSubtle") })

const Chips = styled("div")({ display: "flex", flexWrap: "wrap", gap: 8 })

// Real radios under the labels: arrow keys and screen readers work as usual.
const Chip = styled("label")({
  position: "relative", cursor: "pointer",
  // On a phone the chips share out each row instead of leaving a ragged end.
  [PHONE]: { flex: "1 1 auto", "& span": { justifyContent: "center" } },
  "& input": { position: "absolute", inset: 0, width: "100%", height: "100%", margin: 0, opacity: 0, cursor: "pointer" },
  "& span": {
    ...TYPE.label, display: "flex", alignItems: "center", minHeight: 44, paddingInline: 16,
    border: `1px solid ${tone("inkSubtle")}`, color: tone("inkMuted"),
    transition: `color 250ms ${EASE.hoverCss}, background-color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  },
  "&:hover span": { borderColor: tone("ink"), color: tone("ink") },
  "& input:checked + span": { background: tone("ink"), borderColor: tone("ink"), color: tone("bg") },
  "& input:focus-visible + span": { outline: `1px solid ${tone("accent")}`, outlineOffset: 4 },
})

const Field = styled("div")({ display: "flex", flexDirection: "column", gap: 8 })

const Label = styled("label")({ ...TYPE.label, color: tone("inkSubtle") })

const field = {
  ...TYPE.body,
  // Under 16px, an iPhone zooms the page in when the field is tapped.
  fontSize: 16,
  width: "100%", padding: "10px 0", color: tone("ink"), background: "transparent",
  border: 0, borderBottom: `1px solid ${tone("inkSubtle")}`, borderRadius: 0, outline: "none",
  transition: `border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { borderBottomColor: tone("ink") },
  "&:focus": { borderBottomColor: tone("accent"), boxShadow: `0 1px 0 ${tone("accent")}` },
  "&:disabled": { opacity: 0.5 },
}

const Input = styled("input")(field)

const Textarea = styled("textarea")({ ...field, resize: "none", fieldSizing: "content", minHeight: 112, maxHeight: 280 })

const Trap = styled("input")({ position: "absolute", left: -10000, width: 1, height: 1, opacity: 0 })

const Row = styled("div")({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20 })

const Send = styled("button")({
  ...TYPE.label,
  display: "inline-flex", alignItems: "center", minHeight: 48, paddingInline: 28,
  ...seam("outline"),
  [PHONE]: { flex: "1 1 auto", justifyContent: "center" },
  "&:disabled": { opacity: 0.5, cursor: "progress" },
})

const Whatsapp = styled("a")({
  ...TYPE.label, display: "inline-flex", alignItems: "center", minHeight: 48, borderBottom: `1px solid ${tone("ink")}`,
  transition: `color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover": { color: tone("accent"), borderColor: tone("accent") },
})

const Error = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Done = styled("div")({
  width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
  paddingBlock: 32, marginTop: 16, borderTop: `1px solid ${tone("line")}`, borderBottom: `1px solid ${tone("line")}`,
  [DESKTOP]: { paddingBlock: 48 },
  paddingInline: LAYOUT.margin.mobile,
})

const Received = styled("p")({ ...TYPE.h2, margin: 0 })

const Note = styled("p")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })
