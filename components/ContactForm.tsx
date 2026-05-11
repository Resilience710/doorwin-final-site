"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function ContactForm() {
  const t = useTranslations("contact");
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.email || !form.message) return;

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="max-w-3xl mx-auto px-6 pt-[120px] pb-20">
      <h1 className="text-3xl font-display font-bold text-navy dark:text-white mb-4">{t("title")}</h1>
      <p className="text-gray-600 dark:text-gray-400 mb-8">{t("description")}</p>

      <div className="mb-8 p-5 bg-gray-50 dark:bg-[#131C31] rounded-[12px] border border-gray-200 dark:border-white/[0.08]">
        <span className="text-sm font-semibold text-gray-500">{t("email_label")}: </span>
        <a href={`mailto:${t("email")}`} className="text-orange font-semibold">{t("email")}</a>
      </div>

      {status === "sent" ? (
        <div className="p-8 bg-teal/10 border border-teal/20 rounded-[16px] text-center">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#00C9A7" strokeWidth="2" className="mx-auto mb-4">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <h3 className="text-lg font-bold text-navy dark:text-white mb-2">{t("success_title")}</h3>
          <p className="text-sm text-gray-500">{t("success_desc")}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{t("form_name")}</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder={t("form_name_placeholder")}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-white text-sm focus:border-orange focus:ring-2 focus:ring-orange/20 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{t("form_email")} *</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder={t("form_email_placeholder")}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-white text-sm focus:border-orange focus:ring-2 focus:ring-orange/20 focus:outline-none"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5">{t("form_message")} *</label>
            <textarea
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder={t("form_message_placeholder")}
              rows={5}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 dark:border-white/10 dark:bg-white/[0.06] dark:text-white text-sm focus:border-orange focus:ring-2 focus:ring-orange/20 focus:outline-none resize-none"
              required
            />
          </div>
          <button
            type="submit"
            disabled={status === "sending"}
            className="px-8 py-3 bg-orange text-white font-semibold rounded-lg hover:bg-orange-dark transition-colors border-none cursor-pointer disabled:opacity-50"
          >
            {status === "sending" ? (
              <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              t("form_send")
            )}
          </button>
          {status === "error" && (
            <p className="text-red-500 text-sm">{t("form_error")}</p>
          )}
        </form>
      )}
    </section>
  );
}
