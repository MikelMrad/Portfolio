"use client"
import { useId, useState, type FormEvent } from "react"
import { styled } from "@mui/material/styles"
import { useTranslations } from "next-intl"
import { DESKTOP, EASE, LAYOUT, TYPE, tone } from "@/theme/theme"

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
  const [trap, setTrap] = useState("")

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
        { name, email, message, title: "Portfolio Contact" },
        { publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "" },
      )
      setStatus("sent")
      setName(""); setEmail(""); setMessage("")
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
        <Send type="submit" disabled={busy}>{busy ? t("sending") : t("send")}</Send>
        <Error aria-live="polite">{status === "error" ? t("error") : ""}</Error>
      </Row>
    </Form>
  )
}

const Form = styled("form")({
  width: "100%", maxWidth: 720, display: "flex", flexDirection: "column", gap: 24, textAlign: "start", marginTop: 16,
})

const Title = styled("h3")({ ...TYPE.label, margin: 0, color: tone("inkSubtle") })

const Pair = styled("div")({
  display: "grid", gap: 24,
  [DESKTOP]: { gridTemplateColumns: "1fr 1fr" },
})

const Field = styled("div")({ display: "flex", flexDirection: "column", gap: 8 })

const Label = styled("label")({ ...TYPE.label, color: tone("inkSubtle") })

const field = {
  ...TYPE.body,
  width: "100%", padding: "10px 0", color: tone("ink"), background: "transparent",
  border: 0, borderBottom: `1px solid ${tone("line")}`, borderRadius: 0, outline: "none",
  transition: `border-color 250ms ${EASE.hoverCss}`,
  "&:focus": { borderBottomColor: tone("accent") },
  "&:disabled": { opacity: 0.5 },
}

const Input = styled("input")(field)

const Textarea = styled("textarea")({ ...field, resize: "vertical", minHeight: 112 })

const Trap = styled("input")({ position: "absolute", left: -10000, width: 1, height: 1, opacity: 0 })

const Row = styled("div")({ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20 })

const Send = styled("button")({
  ...TYPE.label,
  minHeight: 48, paddingInline: 28, border: `1px solid ${tone("ink")}`, color: tone("ink"),
  transition: `color 250ms ${EASE.hoverCss}, background-color 250ms ${EASE.hoverCss}, border-color 250ms ${EASE.hoverCss}`,
  "&:hover:not(:disabled)": { background: tone("accent"), borderColor: tone("accent"), color: tone("onAccent") },
  "&:disabled": { opacity: 0.5, cursor: "progress" },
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
