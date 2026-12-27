import { getTranslations, setRequestLocale } from "next-intl/server";

import { NotFoundPage } from "@/components/NotFoundPage";

/**
 * The page behind every address that does not exist. proxy.ts sends its HTML
 * with status 404 (see notFoundPage there); visitors used to get Next's bare
 * English "404 This page could not be found" without a menu (2026-12-27).
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "NotFound" });
  return { title: t("h1"), robots: { index: false, follow: true } };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <NotFoundPage locale={locale} />;
}
