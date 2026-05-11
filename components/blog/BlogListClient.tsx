"use client";

import { useState } from "react";
import type { BlogPost, Category } from "@/lib/blog-types";
import { POSTS_PER_PAGE } from "@/lib/blog-types";
import CategoryFilter from "./CategoryFilter";
import BlogCard from "./BlogCard";
import Pagination from "./Pagination";
import { useTranslations } from "next-intl";

type Props = {
  posts: BlogPost[];
  activeCategory?: Category | null;
};

export default function BlogListClient({
  posts,
  activeCategory = null,
}: Props) {
  const t = useTranslations("blog");
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * POSTS_PER_PAGE;
  const paginated = posts.slice(start, start + POSTS_PER_PAGE);

  return (
    <>
      {/* Category filter */}
      <div className="mb-8">
        <CategoryFilter activeCategory={activeCategory} />
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <p className="text-gray-500 py-12 text-center">{t("no_posts")}</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((post) => (
            <BlogCard key={post.slug} post={post} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setPage}
      />
    </>
  );
}
