import type { MetadataRoute } from "next";
import { getWebsiteSettings } from "@/services/settings";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getWebsiteSettings();
  return {
    name: settings.siteName,
    short_name: settings.siteName.slice(0, 12),
    description: settings.tagline || settings.seoDefaults?.description || settings.siteName,
    start_url: "/",
    display: "standalone",
    background_color: settings.themeColors.background,
    theme_color: settings.themeColors.primary,
    icons: settings.favicon
      ? [{ src: settings.favicon, sizes: "any", type: "image/png" }]
      : undefined,
  };
}
