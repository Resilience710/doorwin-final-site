import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import type { BlogPost } from "@/lib/blog-types";

const categoryGradients: Record<string, string> = {
  Rehber: "from-orange to-orange-light",
  "Sektör": "from-blue to-blue-light",
  "İpucu": "from-teal to-[#4DE8CC]",
  Haber: "from-navy to-navy-light",
};

export default function BlogCard({ post }: { post: BlogPost }) {
  const t = useTranslations("blog");
  const gradient =
    categoryGradients[post.category] || "from-orange to-orange-light";
  const hasCover = post.coverImage
    && !post.coverImage.includes("default")
    && post.coverImage.length > 1
    && (post.coverImage.startsWith("/") || post.coverImage.startsWith("http"));

  return (
    <Link
      href={{ pathname: "/blog/[slug]", params: { slug: post.slug } }}
      className="group block rounded-[16px] overflow-hidden border border-gray-100 dark:border-white/[0.06] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg no-underline bg-white dark:bg-[#131C31]"
    >
      {/* Cover */}
      <div className="h-[200px] relative overflow-hidden">
        {hasCover ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 400px"
            quality={85}
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}
          >
            <Image
              src="/logo.webp"
              alt="Doorwin"
              width={48}
              height={48}
              className="opacity-30"
            />
          </div>
        )}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[11px] font-bold uppercase tracking-[0.5px] text-orange">
          {t(`categories.${post.category}`)}
        </span>
      </div>

      {/* Body */}
      <div className="p-6">
        <div className="flex items-center gap-3 text-[12px] text-gray-400 mb-2">
          <span>{post.date}</span>
          <span>&middot;</span>
          <span>
            {post.readingTime} {t("min_read")}
          </span>
        </div>
        <h3 className="text-[17px] font-bold text-navy dark:text-white mb-2 leading-[1.35] group-hover:text-orange transition-colors">
          {post.title}
        </h3>
        <p className="text-[13px] text-gray-500 leading-[1.6] line-clamp-2">
          {post.description}
        </p>
      </div>
    </Link>
  );
}
