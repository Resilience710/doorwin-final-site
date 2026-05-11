"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { trackNewsletterSignup } from "@/lib/analytics";

type Props = {
  source: string;
  variant?: "footer" | "inline";
};

export default function NewsletterForm({ source, variant = "inline" }: Props) {
  const t = useTranslations("footer");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus("error");
      return;
    }

    setStatus("loading");

    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });

      if (res.ok) {
        setStatus("success");
        setEmail("");
        trackNewsletterSignup(source);
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  const isFooter = variant === "footer";

  if (status === "success") {
    return (
      <div className={`flex items-center gap-2 ${isFooter ? "text-teal" : "text-teal"}`}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <polyline points="20 6 9 17 4 12" />
        </svg>
        <span className="text-sm font-semibold">{t("newsletter_success")}</span>
      </div>
    );
  }

  return (
    <div>
      {!isFooter && (
        <div className="mb-3">
          <h4 className={`text-sm font-bold mb-1 ${isFooter ? "text-white" : "text-navy"}`}>
            {t("newsletter_title")}
          </h4>
          <p className={`text-xs ${isFooter ? "text-white/40" : "text-gray-500"}`}>
            {t("newsletter_desc")}
          </p>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (status === "error") setStatus("idle");
          }}
          placeholder={t("newsletter_placeholder")}
          className={`flex-1 min-w-0 px-4 py-2.5 rounded-lg text-sm border transition-colors focus:outline-none ${
            isFooter
              ? "bg-white/[0.06] border-white/[0.1] text-white placeholder:text-white/30 focus:border-orange"
              : "bg-white border-gray-200 text-gray-800 placeholder:text-gray-400 focus:border-orange focus:ring-2 focus:ring-orange/20"
          } ${status === "error" ? "border-red-400" : ""}`}
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="px-5 py-2.5 rounded-lg bg-orange text-white text-sm font-semibold hover:bg-orange-dark transition-colors disabled:opacity-60 cursor-pointer border-none shrink-0"
        >
          {status === "loading" ? (
            <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            t("newsletter_button")
          )}
        </button>
      </form>
      {status === "error" && (
        <p className="text-red-400 text-xs mt-1.5">{t("newsletter_error")}</p>
      )}
    </div>
  );
}
