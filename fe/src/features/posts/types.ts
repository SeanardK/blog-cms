export interface NamedSlug {
  name: string;
  slug: string;
}

export interface Article {
  title: string;
  slug: string;
  excerpt: string;
  coverUrl: string;
  author: { name: string };
  category: NamedSlug | null;
  tags: NamedSlug[];
  publishedAt: string;
  updatedAt: string;
  readMinutes: number;
}

export interface ArticlePage {
  articles: Article[];
  page: number;
  pages: number;
  site?: string;
}

export interface FullArticle extends Article {
  html: string;
  summary: string;
}
