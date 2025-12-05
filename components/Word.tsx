import React, { useEffect, useRef, useState } from 'react';
import { QuranWord } from '../types';
import { getFullAudioUrl } from '../services/quranService';

interface WordProps {
  word: QuranWord;
  isHighContrast: boolean;
  isHighlighted?: boolean;
  onInteraction?: () => void;
}

const Word: React.FC<WordProps> = ({ word, isHighContrast, isHighlighted = false, onInteraction }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playCountRef = useRef(0);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const handlePlay = () => {
    if (!word.audio_url) return;

    // Notify parent to stop other playback (like full verse reading)
    if (onInteraction) onInteraction();

    // Stop existing audio if any
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }

    const fullUrl = getFullAudioUrl(word.audio_url);
    if (!fullUrl) return;

    const audio = new Audio(fullUrl);
    audioRef.current = audio;
    playCountRef.current = 0;
    setIsPlaying(true);

    const playSequence = () => {
      if (!audioRef.current) return;
      
      const playPromise = audioRef.current.play();
      
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          // Ignore AbortError which happens if we pause/reset quickly
          if (error.name !== 'AbortError') {
            console.error("Audio play error:", error);
          }
          // If interrupted, we just stop the UI state if needed, 
          // but usually the next click handles state reset.
        });
      }
    };

    audio.onended = () => {
      playCountRef.current += 1;
      // Play 3 times total
      if (playCountRef.current < 3 && audioRef.current) {
        audioRef.current.currentTime = 0;
        // Small delay to make repetition sound natural
        setTimeout(() => {
            if (audioRef.current) playSequence();
        }, 150);
      } else {
        setIsPlaying(false);
      }
    };

    audio.onerror = () => setIsPlaying(false);

    // Start first play
    playSequence();
  };

  // Skip rendering non-words as interactive if they don't have audio
  const isInteractable = !!word.audio_url;

  // Determine active styling based on local playback OR external highlighting (verse playback)
  const showActiveState = isPlaying || isHighlighted;

  return (
    <span
      role="button"
      tabIndex={isInteractable ? 0 : -1}
      onClick={handlePlay}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePlay();
        }
      }}
      aria-label={`Play audio for word: ${word.text_uthmani} (plays 3 times)`}
      className={`
        inline-block mx-1 my-2 px-3 py-1 rounded-lg cursor-pointer transition-all duration-200
        font-arabic text-4xl md:text-5xl leading-loose select-none
        ${isHighContrast 
            ? 'focus:ring-4 focus:ring-yellow-400 focus:bg-yellow-900' 
            : 'focus:ring-2 focus:ring-emerald-400 focus:bg-emerald-900/50'}
        ${showActiveState 
            ? (isHighContrast ? 'bg-yellow-400 text-black' : 'text-emerald-300 scale-110 bg-emerald-900/30') 
            : (isHighContrast ? 'text-white hover:text-yellow-300' : 'text-slate-200 hover:text-emerald-400')}
      `}
    >
      {word.text_uthmani}
    </span>
  );
};

export default Word;