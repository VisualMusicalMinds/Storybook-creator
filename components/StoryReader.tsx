import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Story, StoryPage, ImageSize } from '../types';
import { generateIllustration, generateSpeech } from '../services/geminiService';

interface Props {
  story: Story;
  onBack: () => void;
}

const StoryReader: React.FC<Props> = ({ story, onBack }) => {
  const [pageIndex, setPageIndex] = useState(0);
  const [images, setImages] = useState<Record<number, string>>({});
  const [imageLoading, setImageLoading] = useState(false);
  
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [imageSize, setImageSize] = useState<ImageSize>(ImageSize.SIZE_1K);

  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  const currentPage: StoryPage = story.pages[pageIndex];

  // Initialize Audio Context once
  useEffect(() => {
    audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    return () => {
      audioContextRef.current?.close();
    };
  }, []);

  // Stop audio when page changes
  useEffect(() => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    setIsPlaying(false);
    setAudioBuffer(null);
  }, [pageIndex]);

  // Generate Image for current page
  useEffect(() => {
    const fetchImage = async () => {
      // If we already have this page's image for this size (simplified caching), ignore
      // Ideally we cache by size+index, but simple index caching is okay for this demo 
      // if we reset on size change.
      // Let's reset images if size changes globally? No, let's just refetch.
      if (images[pageIndex]) return;

      setImageLoading(true);
      try {
        const url = await generateIllustration(currentPage.imagePrompt, imageSize);
        setImages(prev => ({ ...prev, [pageIndex]: url }));
      } catch (e) {
        console.error("Image generation failed", e);
      } finally {
        setImageLoading(false);
      }
    };

    fetchImage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIndex, imageSize, currentPage.imagePrompt]); // Only re-run if these change

  // Generate Audio for current page
  useEffect(() => {
    const fetchAudio = async () => {
      setAudioLoading(true);
      try {
        const buffer = await generateSpeech(currentPage.text);
        setAudioBuffer(buffer);
      } catch (e) {
        console.error("Audio generation failed", e);
      } finally {
        setAudioLoading(false);
      }
    };
    fetchAudio();
  }, [currentPage.text]);

  const playAudio = useCallback(() => {
    if (!audioBuffer || !audioContextRef.current) return;

    if (isPlaying) {
      sourceRef.current?.stop();
      setIsPlaying(false);
      return;
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);
    source.onended = () => setIsPlaying(false);
    source.start();
    sourceRef.current = source;
    setIsPlaying(true);
  }, [audioBuffer, isPlaying]);

  const handleNext = () => {
    if (pageIndex < story.pages.length - 1) setPageIndex(p => p + 1);
  };

  const handlePrev = () => {
    if (pageIndex > 0) setPageIndex(p => p - 1);
  };

  return (
    <div className="flex flex-col h-screen bg-amber-50 relative overflow-hidden">
      {/* Header/Controls */}
      <div className="p-4 flex items-center justify-between bg-white/80 backdrop-blur-sm border-b border-amber-200 z-10">
        <button 
          onClick={onBack}
          className="text-amber-700 font-bold hover:bg-amber-100 px-4 py-2 rounded-xl transition-colors"
        >
          ← Library
        </button>
        <h2 className="text-xl font-bold text-amber-900 truncate px-4">{story.title}</h2>
        <div className="flex items-center gap-2">
           <label className="text-sm font-bold text-amber-800 hidden md:block">Quality:</label>
           <select 
            value={imageSize}
            onChange={(e) => {
              setImageSize(e.target.value as ImageSize);
              setImages({}); // Clear cache to force regenerate
            }}
            className="bg-amber-100 border border-amber-300 rounded-lg text-amber-900 text-sm p-2 focus:ring-amber-500 focus:border-amber-500"
           >
             <option value={ImageSize.SIZE_1K}>1K</option>
             <option value={ImageSize.SIZE_2K}>2K</option>
             <option value={ImageSize.SIZE_4K}>4K</option>
           </select>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row items-center justify-center p-4 md:p-8 gap-6 overflow-y-auto">
        
        {/* Image Container */}
        <div className="relative w-full md:w-1/2 aspect-square max-w-lg bg-white rounded-3xl shadow-xl overflow-hidden border-8 border-white group">
          {imageLoading ? (
             <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 text-gray-400">
               <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-amber-400 mb-2"></div>
               <p>Painting...</p>
             </div>
          ) : images[pageIndex] ? (
            <img 
              src={images[pageIndex]} 
              alt="Story illustration" 
              className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 text-gray-400">
              <p>Image unavailable</p>
            </div>
          )}
          
          {/* Page Number Badge */}
          <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 font-bold w-10 h-10 flex items-center justify-center rounded-full shadow-lg">
            {pageIndex + 1}
          </div>
        </div>

        {/* Text Container */}
        <div className="w-full md:w-1/2 max-w-lg flex flex-col gap-6">
          <div className="bg-white p-6 md:p-8 rounded-3xl shadow-lg border-2 border-amber-100 min-h-[200px] flex flex-col justify-center relative">
            <p className="text-lg md:text-2xl text-gray-800 leading-relaxed font-medium">
              {currentPage.text}
            </p>
            
            {/* Audio Button */}
            <button 
              onClick={playAudio}
              disabled={audioLoading || !audioBuffer}
              className={`absolute -top-6 -right-6 p-4 rounded-full shadow-lg transition-all ${
                audioLoading 
                  ? 'bg-gray-200' 
                  : isPlaying 
                    ? 'bg-red-400 hover:bg-red-500 animate-pulse' 
                    : 'bg-green-400 hover:bg-green-500 hover:scale-110'
              }`}
            >
              {audioLoading ? (
                 <svg className="w-8 h-8 text-gray-500 animate-spin" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="30 30" /></svg>
              ) : isPlaying ? (
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              ) : (
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" /></svg>
              )}
            </button>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between gap-4">
             <button 
               onClick={handlePrev} 
               disabled={pageIndex === 0}
               className="flex-1 bg-amber-200 hover:bg-amber-300 text-amber-900 py-3 rounded-2xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
             >
               Previous
             </button>
             <button 
               onClick={handleNext} 
               disabled={pageIndex === story.pages.length - 1}
               className="flex-1 bg-amber-400 hover:bg-amber-500 text-amber-900 py-3 rounded-2xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md"
             >
               Next Page
             </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryReader;