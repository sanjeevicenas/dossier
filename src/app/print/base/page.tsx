import type { Metadata } from "next";

import { PrintToolbar } from "@/components/documents/print-toolbar";
import { ResumeDocument } from "@/components/documents/resume-document";
import { verifyPrintAccess } from "@/lib/pdf/print-access";
import { loadProfile } from "@/lib/profile-data";
import { loadSettings } from "@/lib/settings-data";
import { loadTheme } from "@/lib/theme-data";
import { BUILT_IN_THEMES, printCss } from "@/lib/themes";

export const metadata: Metadata = { title: "Base resume", robots: { index: false } };

/** The base resume on its own, for the PDF renderer (E5-5) to print. */
export default async function PrintBaseResumePage() {
  await verifyPrintAccess("/print/base");
  const [profile, settings] = await Promise.all([loadProfile(), loadSettings()]);
  const theme = (await loadTheme(settings.baseThemeId)) ?? BUILT_IN_THEMES[0];
  const docTitle = profile.basics.name ? `${profile.basics.name} - Resume` : "Resume";

  return (
    <>
      <PrintToolbar documentTitle={docTitle} paper={settings.paper} />
      <style>{printCss(theme, settings.paper)}</style>
      <div id="dossier-document">
        <ResumeDocument theme={theme} profile={profile} paper={settings.paper} includeReferences={settings.includeRefs} language={settings.resumeLanguage} />
      </div>
    </>
  );
}
