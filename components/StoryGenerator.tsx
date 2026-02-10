import React, { useState } from 'react';
import { generateStory } from '../services/geminiService';
import { Story } from '../types';

interface Props {
  onStoryGenerated: (story: Story) => void;
}

const StoryGenerator: React.FC<Props> = ({ onStoryGenerated }) => {
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    try {
      const story = await generateStory(topic);
      onStoryGenerated(story);
    } catch (e) {
      console.error(e);
      alert("Oops! The magic quill broke. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-[2rem] shadow-2xl overflow-hidden border-4 border-sky-200">
        <div className="bg-sky-400 p-8 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]"></div>
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-md">Story Maker</h1>
          <p className="text-sky-100 text-lg">What adventure shall we go on today?</p>
        </div>

        <div className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 text-lg font-bold mb-2 ml-2">
                I want a story about...
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., a brave space cat"
                className="w-full bg-gray-50 border-2 border-gray-200 rounded-2xl px-6 py-4 text-xl focus:outline-none focus:border-sky-400 focus:ring-4 focus:ring-sky-100 transition-all placeholder-gray-300"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !topic.trim()}
              className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white font-bold text-2xl py-5 rounded-2xl shadow-lg transform transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100 flex items-center justify-center gap-3"
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Writing...</span>
                </>
              ) : (
                <>
                  <span>✨</span> Create Magic!
                </>
              )}
            </button>
          </form>
          
          <div className="mt-8 grid grid-cols-3 gap-4 text-center opacity-60">
             <div className="flex flex-col items-center">
                <span className="text-2xl mb-1">📖</span>
                <span className="text-xs font-bold text-gray-500">Read</span>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-2xl mb-1">🎨</span>
                <span className="text-xs font-bold text-gray-500">See</span>
             </div>
             <div className="flex flex-col items-center">
                <span className="text-2xl mb-1">🎧</span>
                <span className="text-xs font-bold text-gray-500">Listen</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StoryGenerator;