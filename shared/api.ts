export type Lang = 'el' | 'sq';

export interface MonumentCard {
  id: string;
  slug: string;
  title: string;
  district: string | null;
  cover: string | null;
}

export interface CategorySummary {
  id: string;
  slug: string;
  title: string;
  count: number;
  cover: string | null;
}

export interface CategoryDetail {
  title: string;
  slug: string;
  subcategories: {
    id: string;
    title: string;
    intro: { slug: string; title: string; excerpt: string } | null;
    monuments: MonumentCard[];
  }[];
  districts: string[];
}

export interface Pin extends MonumentCard {
  categoryId: string;
  lat: number;
  lng: number;
}

export interface MapData {
  categories: { id: string; title: string }[];
  pins: Pin[];
}

export interface MonumentDetail {
  slug: string;
  title: string;
  category: { slug: string; title: string };
  subcategory: string;
  period: string | null;
  district: string | null;
  metropolis: string | null;
  text: string;
  position: { lat: number; lng: number; approximate: boolean } | null;
  photos: { file: string; caption: string }[];
}
