"use client";

import { useTranslations } from "next-intl";

type Props = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: Props) {
  const t = useTranslations("blog");

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-2 mt-12">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:border-orange hover:text-orange transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white"
      >
        {t("prev")}
      </button>

      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
        <button
          key={page}
          onClick={() => onPageChange(page)}
          className={`w-10 h-10 rounded-lg text-sm font-semibold transition-colors cursor-pointer border ${
            page === currentPage
              ? "bg-orange text-white border-orange"
              : "bg-white text-gray-600 border-gray-200 hover:border-orange hover:text-orange"
          }`}
        >
          {page}
        </button>
      ))}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className="px-4 py-2 rounded-lg border border-gray-200 text-sm font-semibold text-gray-600 hover:border-orange hover:text-orange transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer bg-white"
      >
        {t("next")}
      </button>
    </div>
  );
}
