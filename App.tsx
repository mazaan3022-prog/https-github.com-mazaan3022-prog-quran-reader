import React, { useState } from 'react';
import { ViewState } from './types';
import SurahDisplay from './components/SurahDisplay';

const App: React.FC = () => {
  const [viewState, setViewState] = useState<ViewState>(ViewState.HOME);
  const [selectedSurah, setSelectedSurah] = useState<{id: number, name: string} | null>(null);
  const [isHighContrast, setIsHighContrast] = useState(false);

  const selectSurah = (id: number, name: string) => {
    setSelectedSurah({ id, name });
    setViewState(ViewState.READING);
  };

  const goHome = () => {
    setViewState(ViewState.HOME);
    setSelectedSurah(null);
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isHighContrast ? 'bg-black text-white' : 'bg-slate-900 text-slate-100'}`}>
      
      {/* Header */}
      <header className="p-6 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-emerald-500">Noor-e-Quran</h1>
          <p className="text-sm text-slate-400 mt-1">Accessible Word-by-Word Audio</p>
        </div>
        <button
          onClick={() => setIsHighContrast(!isHighContrast)}
          className={`px-4 py-2 rounded-full font-medium transition-all
            ${isHighContrast 
              ? 'bg-yellow-400 text-black shadow-[0_0_15px_rgba(250,204,21,0.5)]' 
              : 'bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700'}
          `}
          aria-label={isHighContrast ? "Disable High Contrast" : "Enable High Contrast"}
        >
          {isHighContrast ? '👁️ High Contrast ON' : '👁️ High Contrast OFF'}
        </button>
      </header>

      {/* Main Content */}
      <main className="container mx-auto">
        {viewState === ViewState.HOME ? (
          <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in">
            <h2 className="text-4xl font-bold mb-12 text-center leading-snug">
              Select a Surah to Begin Reading
              <br />
              <span className="text-lg font-normal text-slate-400 block mt-4">
                Click any word to hear its pronunciation.
              </span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              {/* Surah Ar-Rahman */}
              <button
                onClick={() => selectSurah(55, 'Surah Ar-Rahman')}
                className={`group relative p-8 rounded-2xl border transition-all duration-300 transform hover:-translate-y-2
                  ${isHighContrast 
                    ? 'border-yellow-500 bg-black hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]' 
                    : 'border-slate-700 bg-slate-800 hover:border-emerald-500 hover:bg-slate-750 hover:shadow-2xl'}
                `}
              >
                <div className="absolute top-4 right-4 text-6xl opacity-10 font-arabic">٥٥</div>
                <h3 className={`text-3xl font-bold mb-2 ${isHighContrast ? 'text-yellow-400' : 'text-emerald-400'}`}>
                  Surah Ar-Rahman
                </h3>
                <p className="text-xl font-arabic text-right mb-4">سورة الرحمن</p>
                <p className="text-slate-400">"The Beneficent" - Known as the beauty of the Quran.</p>
                <div className={`mt-6 inline-flex items-center font-bold ${isHighContrast ? 'text-white' : 'text-emerald-300'}`}>
                  Read Now <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                </div>
              </button>

              {/* Surah Muhammad */}
              <button
                onClick={() => selectSurah(47, 'Surah Muhammad')}
                className={`group relative p-8 rounded-2xl border transition-all duration-300 transform hover:-translate-y-2
                  ${isHighContrast 
                    ? 'border-yellow-500 bg-black hover:shadow-[0_0_30px_rgba(234,179,8,0.3)]' 
                    : 'border-slate-700 bg-slate-800 hover:border-emerald-500 hover:bg-slate-750 hover:shadow-2xl'}
                `}
              >
                <div className="absolute top-4 right-4 text-6xl opacity-10 font-arabic">٤٧</div>
                <h3 className={`text-3xl font-bold mb-2 ${isHighContrast ? 'text-yellow-400' : 'text-emerald-400'}`}>
                  Surah Muhammad
                </h3>
                <p className="text-xl font-arabic text-right mb-4">سورة محمد</p>
                <p className="text-slate-400">Named after the final Prophet (PBUH).</p>
                <div className={`mt-6 inline-flex items-center font-bold ${isHighContrast ? 'text-white' : 'text-emerald-300'}`}>
                  Read Now <span className="ml-2 transition-transform group-hover:translate-x-1">→</span>
                </div>
              </button>
            </div>

            <div className="mt-20 max-w-2xl text-center p-6 rounded-xl bg-slate-800/30 border border-slate-800">
               <h4 className="font-semibold text-emerald-500 mb-2">Accessibility Note</h4>
               <p className="text-slate-400 text-sm">
                 This app is optimized for users with visual impairments. You can use the <strong>High Contrast</strong> mode (top right) and navigate using the <strong>Tab</strong> key. Press <strong>Enter</strong> or click on any Arabic word to hear it spoken clearly.
               </p>
            </div>
          </div>
        ) : (
          selectedSurah && (
            <SurahDisplay 
              chapterId={selectedSurah.id} 
              chapterName={selectedSurah.name}
              isHighContrast={isHighContrast}
              onBack={goHome}
            />
          )
        )}
      </main>
    </div>
  );
};

export default App;
