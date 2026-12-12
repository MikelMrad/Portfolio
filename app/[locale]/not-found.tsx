import { getTranslations } from "next-intl/server"
import { NotFoundView } from "@/components/NotFoundView"

export default async function NotFound() {
  const t = await getTranslations("notFound")
  return <NotFoundView title={t("title")} back={t("back")} />
}
