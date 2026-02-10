import React, { useState, useEffect } from 'react';

interface Props {
  onKeySelected: () => void;
}

const ApiKeyGatekeeper: React.FC<Props> = ({ onKeySelected }) => {
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkKey();
  }, []);

  const checkKey = async () => {
    try {
      if (window.aistudio && await window.aistudio.hasSelectedApiKey()) {
        onKeySelected();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setChecking(false);
    }
  };

  const handleSelectKey = async () => {
    setError(null);
    try {
      if (window.aistudio) {
        await window.aistudio.openSelectKey();
        // Assume success as per guidelines, but we can verify
        onKeySelected();
      } else {
        setError("AI Studio environment not detected.");
      }
    } catch (e: any) {
      if (e.message?.includes("Requested entity was not found")) {
        setError("Key selection failed. Please try again.");
      } else {
        setError("An error occurred selecting the key.");
      }
    }
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-sky-100 flex items-center justify-center">
        <div className="animate-bounce text-2xl font-bold text-sky-600">Loading Magic...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center border-4 border-yellow-400">
        <h1 className="text-4xl font-bold text-gray-800 mb-4">Magic Storybook</h1>
        <p className="text-gray-600 mb-8 text-lg">
          To start the magic, we need to unlock the library!
        </p>
        
        {error && (
          <div className="bg-red-100 text-red-600 p-3 rounded-lg mb-4 text-sm font-bold">
            {error}
          </div>
        )}

        <button 
          onClick={handleSelectKey}
          className="w-full bg-yellow-400 hover:bg-yellow-300 text-yellow-900 font-bold text-xl py-4 px-6 rounded-2xl transition-transform hover:scale-105 active:scale-95 shadow-lg flex items-center justify-center gap-2"
        >
          <span>🔑</span> Unlock with API Key
        </button>
        
        <p className="mt-6 text-xs text-gray-400">
          Powered by Gemini. 
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-500 ml-1">
            Billing Info
          </a>
        </p>
      </div>
    </div>
  );
};

export default ApiKeyGatekeeper;