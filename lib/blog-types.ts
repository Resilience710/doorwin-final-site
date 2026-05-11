export const CATEGORIES = ["Rehber", "Sektör", "İpucu", "Haber"] as const;
export type Category = (typeof CATEGORIES)[number];

export const POSTS_PER_PAGE = 6;

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: Category;
  locale: string;
  coverImage: string;
  middleImage: string;
  endImage: string;
  ogImage: string;
  tags: string[];
  author: string;
  authorRole: string;
  seoTitle: string;
  seoDescription: string;
  canonicalUrl: string;
  noIndex: boolean;
  translationKey: string;
  readingTime: number;
  updatedAt: string;
  content: string;
};
