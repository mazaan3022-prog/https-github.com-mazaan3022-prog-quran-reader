import React, { useEffect, useRef, useState } from 'react';
import { SurahData, QuranVerse } from '../types';
import { fetchSurahData, getFullAudioUrl } from '../services/quranService';
import { getSurahInsight } from '../services/geminiService';
import Word from './Word';

interface SurahDisplayProps {
  chapterId: number;
  chapterName: string;
  isHighContrast: boolean;
  onBack: () => void;
}

const SurahDisplay: React.FC<SurahDisplayProps> = ({ chapterId, chapterName, isHighContrast, onBack }) => {
  const [data, setData] = useState<SurahData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [loadingInsight, setLoadingInsight] = useState(false);

  // Verse Playback State
  const [playingVerseId, setPlayingVerseId] = useState<number | null>(null);
  const [activeWordId, setActiveWordId] = useState<number | null>(null);
  const versePlayerRef = useRef<HTMLAudioElement | null>(null);
  const stopPlaybackRef = useRef<boolean>(false);

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        const surahData = await fetchSurahData(chapterId);
        if (mounted) setData(surahData);
      } catch (err) {
        if (mounted) setError("Could not load Surah data. Please check your internet connection.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    const loadInsight = async () => {
      setLoadingInsight(true);
      const insight = await getSurahInsight(chapterName);
      if (mounted) {
        setAiInsight(insight);
        setLoadingInsight(false);
      }
    };

    loadData();
    loadInsight();

    return () => { 
      mounted = false; 
      stopVersePlayback();
    };
  }, [chapterId, chapterName]);

  const stopVersePlayback = () => {
    stopPlaybackRef.current = true;
    if (versePlayerRef.current) {
      versePlayerRef.current.pause();
      versePlayerRef.current = null;
    }
    setPlayingVerseId(null);
    setActiveWordId(null);
  };

  const handlePlayVerse = async (verse: QuranVerse) => {
    // If clicking the same verse that is playing, stop it.
    if (playingVerseId === verse.id) {
      stopVersePlayback();
      return;
    }

    // Stop any current playback before starting new
    stopVersePlayback();
    
    // Start new playback
    // We use a timeout to let the previous pause state settle if necessary, 
    // although synchronous pause is usually fine.
    setTimeout(() => {
        stopPlaybackRef.current = false;
        setPlayingVerseId(verse.id);

        const wordsToPlay = verse.words.filter(w => !!w.audio_url);
        
        const playNextWord = (index: number) => {
          if (stopPlaybackRef.current) return;
          
          if (index >= wordsToPlay.length) {
            // Finished verse
            setPlayingVerseId(null);
            setActiveWordId(null);
            return;
          }

          const word = wordsToPlay[index];
          const url = getFullAudioUrl(word.audio_url);
          
          if (url) {
            setActiveWordId(word.id);
            const audio = new Audio(url);
            versePlayerRef.current = audio;
            
            audio.onended = () => {
              playNextWord(index + 1);
            };
            
            audio.onerror = () => {
              console.error("Error playing word in verse sequence, skipping...");
              playNextWord(index + 1);
            };

            const playPromise = audio.play();
            if (playPromise !== undefined) {
                playPromise.catch(e => {
                    // Only log if it's not an abort error caused by stopping
                    if (e.name !== 'AbortError') {
                        console.error("Play error in verse sequence", e);
                    }
                    // If error, try next word? Or stop? 
                    // Usually better to stop or skip. Let's skip.
                    if (!stopPlaybackRef.current) {
                        playNextWord(index + 1);
                    }
                });
            }
          } else {
            playNextWord(index + 1);
          }
        };

        // Start sequence
        playNextWord(0);
    }, 50);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-xl">Loading Surah {chapterName}...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-4">
        <p className="text-red-400 text-xl mb-4">{error}</p>
        <button onClick={onBack} className="px-6 py-2 bg-slate-700 rounded hover:bg-slate-600">
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pb-20">
      <div className="sticky top-0 z-10 bg-slate-900/95 backdrop-blur shadow-lg border-b border-slate-800 p-4 flex justify-between items-center mb-6">
        <button 
          onClick={onBack}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold transition-colors
            ${isHighContrast ? 'bg-yellow-400 text-black hover:bg-yellow-500' : 'bg-emerald-600 text-white hover:bg-emerald-700'}
          `}
          aria-label="Back to Home"
        >
          ← Back
        </button>
        <h2 className="text-2xl font-bold font-arabic text-center flex-1">{chapterName}</h2>
      </div>

      {/* AI Insight Section */}
      <div className={`mx-4 mb-8 p-6 rounded-xl border ${isHighContrast ? 'border-yellow-500 bg-black' : 'border-slate-700 bg-slate-800'}`}>
        <h3 className={`text-lg font-semibold mb-2 flex items-center gap-2 ${isHighContrast ? 'text-yellow-400' : 'text-emerald-400'}`}>
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          AI Reflection
        </h3>
        {loadingInsight ? (
          <div className="h-4 w-2/3 bg-slate-700 rounded animate-pulse"></div>
        ) : (
          <p className="text-lg leading-relaxed">{aiInsight}</p>
        )}
      </div>

      {/* Verses */}
      <div className="space-y-8 px-4" dir="rtl">
        {data?.verses.map((verse) => {
          const isPlayingThisVerse = playingVerseId === verse.id;
          
          return (
            <div key={verse.id} className={`p-4 md:p-6 rounded-2xl transition-all duration-300 ${isHighContrast ? 'bg-black border-2 border-slate-700' : 'bg-slate-800/50 hover:bg-slate-800'}`}>
               <div className="flex flex-col gap-4">
                 
                 {/* Verse Controls Row */}
                 <div className="flex items-center justify-between gap-4 border-b border-slate-700/50 pb-4 mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`flex items-center justify-center w-10 h-10 border-2 rounded-full font-bold ${isHighContrast ? 'border-yellow-500 text-yellow-500' : 'border-emerald-500 text-emerald-500'}`}>
                        {verse.verse_key.split(':')[1]}
                      </div>
                      <span className="text-slate-500 text-sm font-sans dir-ltr">
                        {verse.verse_key}
                      </span>
                    </div>

                    <button 
                      onClick={() => handlePlayVerse(verse)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold text-sm transition-all
                        ${isPlayingThisVerse
                          ? 'bg-red-500 text-white animate-pulse'
                          : (isHighContrast ? 'bg-yellow-400 text-black hover:bg-yellow-500' : 'bg-emerald-600 text-white hover:bg-emerald-700')
                        }
                      `}
                      aria-label={isPlayingThisVerse ? "Stop playing verse" : "Play full verse"}
                    >
                      {isPlayingThisVerse ? (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                          </svg>
                          Stop
                        </>
                      ) : (
                        <>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                          </svg>
                          Play Verse
                        </>
                      )}
                    </button>
                 </div>

                 {/* Verse Text */}
                 <div className="flex flex-wrap justify-start gap-y-4 leading-loose">
                   {verse.words.map((word) => (
                     <Word 
                        key={`${verse.id}-${word.id}`} 
                        word={word} 
                        isHighContrast={isHighContrast}
                        isHighlighted={isPlayingThisVerse && activeWordId === word.id}
                        onInteraction={() => {
                          // If the user interacts with a word specifically, stop the verse auto-play
                          if (isPlayingThisVerse) stopVersePlayback();
                        }}
                     />
                   ))}
                 </div>
                 
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SurahDisplay;