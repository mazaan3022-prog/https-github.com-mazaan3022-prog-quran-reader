export interface QuranWord {
  id: number;
  position: number;
  audio_url: string | null;
  char_type_name: string;
  text_uthmani: string;
  text_indopak?: string;
  translation?: {
    text: string;
    language_name: string;
  };
  transliteration?: {
    text: string;
    language_name: string;
  };
}

export interface QuranVerse {
  id: number;
  verse_key: string;
  text_uthmani: string;
  words: QuranWord[];
  translations?: {
    id: number;
    resource_id: number;
    text: string;
  }[];
}

export interface ChapterInfo {
  id: number;
  name_simple: string;
  name_arabic: string;
  verses_count: number;
}

export interface SurahData {
  verses: QuranVerse[];
  meta?: any;
}

export enum ViewState {
  HOME = 'HOME',
  READING = 'READING'
}
