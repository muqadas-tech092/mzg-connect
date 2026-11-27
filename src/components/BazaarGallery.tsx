import BazaarBento from "./BazaarBento";
import { getT } from "@/lib/i18n-server";

export default async function BazaarGallery() {
  const { t } = await getT();
  return <BazaarBento eyebrow={t("bazaar.eyebrow")} title={t("gallery.title")} credit={t("gallery.credit")} />;
}
