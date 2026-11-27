import Link from "next/link";
import { getT } from "@/lib/i18n-server";
import Magnetic from "./Magnetic";

/** Opens the listing request form. */
export default async function ListingCTA() {
  const { t } = await getT();
  return (
    <div className="mt-8">
      <Magnetic>
        <Link href="/list-your-business" className="btn-primary">{t("join.cta")}</Link>
      </Magnetic>
    </div>
  );
}
