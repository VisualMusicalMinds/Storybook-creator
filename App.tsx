import React, { useState } from 'react';
import ApiKeyGatekeeper from './components/ApiKeyGatekeeper';
import StoryGenerator from './components/StoryGenerator';
import StoryReader from './components/StoryReader';
import ChatBot from './components/ChatBot';
import { Story } from './types';

const App: React.FC = () => {
  const [apiKeyVerified, setApiKeyVerified] = useState(false);
  const [currentStory, setCurrentStory] = useState<Story | null>(null);

  if (!apiKeyVerified) {
    return <ApiKeyGatekeeper onKeySelected={() => setApiKeyVerified(true)} />;
  }

  return (
    <div className="font-sans text-gray-900 antialiased">
      {currentStory ? (
        <StoryReader 
          story={currentStory} 
          onBack={() => setCurrentStory(null)} 
        />
      ) : (
        <StoryGenerator onStoryGenerated={setCurrentStory} />
      )}
      <ChatBot />
    </div>
  );
};

export default App;