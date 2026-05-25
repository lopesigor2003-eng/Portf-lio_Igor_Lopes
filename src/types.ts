export interface PortfolioItem {
  name: string;
  url: string;
  title: string;
  headings: string[];
  paragraphs: string[];
  images: string[];
}

export type CategoryKey = 'social' | 'wordpress' | 'editorial' | 'sports' | 'military' | 'all';

export interface CategorySpec {
  key: CategoryKey;
  label: string;
  description: string;
}
