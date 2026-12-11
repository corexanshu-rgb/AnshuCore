import { ReactNode } from "react";
import { useRouter } from "next/router";
import Seo, { SeoProps } from "@/components/Seo";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import ScrollGlassBackdrop from "@/components/ScrollGlassBackdrop";
import type {
  NavigationSettings,
  ProfileSettings,
  SeoLegalSettings,
} from "@/lib/types";

interface LayoutProps {
  children: ReactNode;
  seo: SeoLegalSettings;
  profile: ProfileSettings;
  navigation: NavigationSettings;
  seoOverrides?: Omit<SeoProps, "seo" | "profile">;
  backdropEnabled?: boolean;
}

export default function Layout({
  children,
  seo,
  profile,
  navigation,
  seoOverrides,
  backdropEnabled = true,
}: LayoutProps) {
  const router = useRouter();
  const isPreviewEmbed = router.query?.preview_embed === "1";

  return (
    <div className="relative min-h-screen flex flex-col bg-[#F1EEE8] ac-porcelain-canvas overflow-x-clip">
      <Seo seo={seo} profile={profile} {...seoOverrides} />
      {!isPreviewEmbed && <ScrollGlassBackdrop enabled={backdropEnabled} />}
      <Navbar profile={profile} navigation={navigation} />
      <main className="relative z-10 flex-1 pb-28 md:pb-0 bg-transparent">
        {children}
      </main>
      <Footer profile={profile} navigation={navigation} />
      {!isPreviewEmbed && <FloatingActions profile={profile} />}
    </div>
  );
}
