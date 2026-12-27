import { getLocale } from "next-intl/server";

import { NotFoundPage } from "@/components/NotFoundPage";

export default async function NotFound() {
  return <NotFoundPage locale={await getLocale()} />;
}
