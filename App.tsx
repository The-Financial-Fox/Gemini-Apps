
import React, { useState, useCallback } from 'react';
import { Tab, ChatMessage } from './types';
import { analyzeImage, sendChatMessage, resetChat } from './services/geminiService';
import ImageUploader from './components/ImageUploader';
import AnalysisDisplay from './components/AnalysisDisplay';
import ChatBot from './components/ChatBot';
import { SummaryIcon, RoastIcon, ChatIcon } from './components/icons';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Summary);
  
  const [summaryResult, setSummaryResult] = useState<string | null>(null);
  const [roastResult, setRoastResult] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageUpload = useCallback((file: File) => {
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    // Reset analyses and chat when a new image is uploaded
    setSummaryResult(null);
    setRoastResult(null);
    setChatHistory([]);
    resetChat();
    setError(null);
  }, []);

  const handleAnalysis = async (type: 'summary' | 'roast') => {
    if (!imageFile) {
      setError("Please upload an image first.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setActiveTab(type === 'summary' ? Tab.Summary : Tab.Roast);

    const prompt = type === 'summary'
      ? "You are a world-class financial analyst specializing in FP&A for C-suite executives. Analyze the provided financial graph. Create a concise, insightful data storytelling summary tailored for a CFO. Highlight key performance indicators (KPIs), significant trends, anomalies, and potential business implications. The tone should be professional, direct, and action-oriented. Start with a key takeaway and use markdown for formatting."
      : "You are a savage, witty, and brutally honest data visualization expert with a PhD in UI/UX. 'Roast' the provided graph. Point out every flaw in its design, from color choices and chart type to labeling and overall clarity. Be funny and sharp, but ensure your critique provides actionable advice on how to make the graph more effective and visually appealing. Use markdown bullet points for your suggestions.";

    try {
      const result = await analyzeImage(imageFile, prompt);
      if (type === 'summary') {
        setSummaryResult(result);
      } else {
        setRoastResult(result);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    setIsLoading(true);
    setError(null);
    const newHistory: ChatMessage[] = [...chatHistory, { role: 'user', text: message }];
    setChatHistory(newHistory);

    try {
      const responseText = await sendChatMessage(message);
      setChatHistory([...newHistory, { role: 'model', text: responseText }]);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(errorMessage);
       setChatHistory([...newHistory, { role: 'model', text: `Sorry, I encountered an error: ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  const TabButton: React.FC<{tab: Tab, label: string, icon: React.ReactNode}> = ({tab, label, icon}) => (
    <button
        onClick={() => setActiveTab(tab)}
        className={`flex items-center justify-center w-full px-4 py-2.5 text-sm font-medium rounded-md transition-colors
            ${activeTab === tab 
                ? 'bg-blue-600 text-white shadow' 
                : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`
        }
    >
        {icon}
        <span className="ml-2">{label}</span>
    </button>
);


  return (
    <div className="flex flex-col h-screen font-sans text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 shadow-sm p-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-2xl font-bold text-center text-gray-800 dark:text-white">FP&A Graph Analyzer & Advisor</h1>
      </header>
      
      <main className="flex-1 p-4 lg:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 overflow-hidden">
        {/* Left Column */}
        <div className="flex flex-col gap-4 h-full">
          <div className="flex-1 min-h-[300px]">
            <ImageUploader onImageUpload={handleImageUpload} imageUrl={imageUrl} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              onClick={() => handleAnalysis('summary')}
              disabled={!imageFile || isLoading}
              className="w-full px-6 py-3 text-white font-semibold bg-green-600 rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
            >
              Generate FP&A Summary
            </button>
            <button
              onClick={() => handleAnalysis('roast')}
              disabled={!imageFile || isLoading}
              className="w-full px-6 py-3 text-white font-semibold bg-red-600 rounded-lg hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all"
            >
              Roast My Graph
            </button>
          </div>
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">{error}</div>}
        </div>

        {/* Right Column */}
        <div className="flex flex-col gap-4 h-full">
            <div className="grid grid-cols-3 gap-2 bg-gray-200 dark:bg-gray-900/50 p-1 rounded-lg">
                <TabButton tab={Tab.Summary} label="Summary" icon={<SummaryIcon className="w-5 h-5"/>} />
                <TabButton tab={Tab.Roast} label="Roast" icon={<RoastIcon className="w-5 h-5"/>} />
                <TabButton tab={Tab.Chat} label="Chat" icon={<ChatIcon className="w-5 h-5"/>} />
            </div>
            <div className="flex-1 overflow-hidden">
                 {activeTab === Tab.Summary && <AnalysisDisplay title="FP&A Summary" content={summaryResult} isLoading={isLoading && !summaryResult} icon={<SummaryIcon className="w-6 h-6 text-blue-500" />} />}
                 {activeTab === Tab.Roast && <AnalysisDisplay title="Graph Roast" content={roastResult} isLoading={isLoading && !roastResult} icon={<RoastIcon className="w-6 h-6 text-red-500" />} />}
                 {activeTab === Tab.Chat && <ChatBot messages={chatHistory} onSendMessage={handleSendMessage} isLoading={isLoading && chatHistory.length > 0 && chatHistory[chatHistory.length - 1].role === 'user'} />}
            </div>
        </div>
      </main>
    </div>
  );
};

export default App;
