
import React from 'react';
import ReactMarkdown from 'react-markdown';

interface AnalysisDisplayProps {
  title: string;
  content: string | null;
  isLoading: boolean;
  icon: React.ReactNode;
}

const LoadingSkeleton: React.FC = () => (
  <div className="space-y-4 animate-pulse">
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full"></div>
    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-5/6"></div>
  </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ title, content, isLoading, icon }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full w-full overflow-y-auto">
      <div className="flex items-center mb-4">
        {icon}
        <h2 className="text-xl font-bold text-gray-800 dark:text-white ml-3">{title}</h2>
      </div>
      <div className="prose prose-sm sm:prose dark:prose-invert max-w-none">
        {isLoading ? (
          <LoadingSkeleton />
        ) : content ? (
            <ReactMarkdown>{content}</ReactMarkdown>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">Your analysis will appear here. Upload an image and select an action to get started.</p>
        )}
      </div>
    </div>
  );
};

export default AnalysisDisplay;
