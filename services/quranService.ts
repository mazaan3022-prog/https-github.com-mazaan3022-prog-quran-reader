import { SurahData } from '../types';

const BASE_API_URL = 'https://api.quran.com/api/v4';
// Using a reputable CDN for word-by-word audio
const AUDIO_CDN_BASE = 'https://audio.qurancdn.com/';

export const fetchSurahData = async (chapterId: number): Promise<SurahData> => {
  try {
    // Fetch verses with word-by-word audio details
    // We request 'words=true' and 'word_fields=audio_url'
    const response = await fetch(
      `${BASE_API_URL}/verses/by_chapter/${chapterId}?language=en&words=true&word_fields=audio_url,text_uthmani&per_page=50`
    );

    if (!response.ok) {
      throw new Error('Failed to fetch Quran data');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching surah:", error);
    throw error;
  }
};

export const getFullAudioUrl = (urlFragment: string | null): string | null => {
  if (!urlFragment) return null;
  if (urlFragment.startsWith('http')) return urlFragment;
  return `${AUDIO_CDN_BASE}${urlFragment}`;
};
