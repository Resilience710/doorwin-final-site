"use client";

import { ReactNode, useEffect, useState } from "react";
import { trackDownloadClick } from "@/lib/analytics";
import { appendUTM } from "@/lib/utm";

type Props = {
  platform: "ios" | "android";
  source: string;
  href: string;
  className?: string;
  children: ReactNode;
};

const STORE_URLS = {
  ios: "https://apps.apple.com/us/app/doorwin-pvc-aluminum-drawing/id6751275306",
  android: "https://play.google.com/store/apps/details?id=com.doorwin.app",
};

export default function TrackedStoreLink({
  platform,
  source,
  href,
  className = "",
  children,
}: Props) {
  const [finalUrl, setFinalUrl] = useState(href || STORE_URLS[platform]);

  useEffect(() => {
    setFinalUrl(appendUTM(href || STORE_URLS[platform]));
  }, [href, platform]);

  return (
    <a
      href={finalUrl}
      onClick={() => trackDownloadClick(platform, source)}
      className={className}
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  );
}
