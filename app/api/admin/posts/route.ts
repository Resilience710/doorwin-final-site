import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { requireAuth } from "@/lib/admin-auth";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");
export const runtime = "nodejs";

function ensureDir() {
  if (!fs.existsSync(BLOG_DIR)) {
    fs.mkdirSync(BLOG_DIR, { recursive: true });
  }
}

// GET: List all posts, or get a single post by ?slug=
export async function GET(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;
  ensureDir();

  const slug = request.nextUrl.searchParams.get("slug");

  if (slug) {
    const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data, content } = matter(raw);
    return NextResponse.json({
      post: {
        ...data,
        coverImage: data.coverImage || "",
        middleImage: data.middleImage || "",
        endImage: data.endImage || "",
        ogImage: data.ogImage || data.coverImage || "",
        tags: Array.isArray(data.tags) ? data.tags.join(", ") : data.tags || "",
        noIndex: Boolean(data.noIndex),
        content,
      },
    });
  }

  const files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith(".mdx"));
  const posts = files.map((filename) => {
    const raw = fs.readFileSync(path.join(BLOG_DIR, filename), "utf-8");
    const { data } = matter(raw);
    return {
      slug: data.slug || filename.replace(/\.mdx$/, ""),
      title: data.title || "",
      date: data.date || "",
      category: data.category || "",
      locale: data.locale || "tr",
      translationKey: data.translationKey || "",
      noIndex: Boolean(data.noIndex),
    };
  });

  posts.sort((a, b) => (a.date > b.date ? -1 : 1));

  return NextResponse.json({ posts });
}

// POST: Create or update a blog post
export async function POST(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;
  ensureDir();

  const body = await request.json();
  const {
    title,
    slug,
    description,
    date,
    category,
    locale,
    coverImage,
    middleImage,
    endImage,
    ogImage,
    tags,
    author,
    authorRole,
    seoTitle,
    seoDescription,
    canonicalUrl,
    noIndex,
    translationKey,
    content,
  } = body;

  if (!title || !slug || !content || !coverImage) {
    return NextResponse.json(
      { error: "title, slug, content ve coverImage zorunludur" },
      { status: 400 }
    );
  }

  const tagsArray = tags
    ? tags.split(",").map((t: string) => t.trim()).filter(Boolean)
    : [];

  const frontmatter = {
    title,
    description: description || "",
    date: date || new Date().toISOString().split("T")[0],
    category: category || "Rehber",
    slug,
    locale: locale || "tr",
    coverImage: coverImage || "",
    middleImage: middleImage || "",
    endImage: endImage || "",
    ogImage: ogImage || coverImage || "",
    tags: tagsArray,
    author: author || "Doorwin Ekibi",
    authorRole: authorRole || "Pencere & Kapı Uzmanları",
    seoTitle: seoTitle || "",
    seoDescription: seoDescription || "",
    canonicalUrl: canonicalUrl || "",
    noIndex: Boolean(noIndex),
    translationKey: translationKey || slug,
  };

  const mdxContent = matter.stringify(content, frontmatter);
  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);

  fs.writeFileSync(filePath, mdxContent, "utf-8");

  return NextResponse.json({ success: true, slug });
}

// DELETE: Delete a blog post by ?slug=
export async function DELETE(request: NextRequest) {
  const authError = await requireAuth(request);
  if (authError) return authError;
  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug required" }, { status: 400 });
  }

  const filePath = path.join(BLOG_DIR, `${slug}.mdx`);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  fs.unlinkSync(filePath);
  return NextResponse.json({ success: true });
}
