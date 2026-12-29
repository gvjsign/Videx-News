import React from 'react';

interface StaticPageProps {
  title: string;
}

export const StaticPage: React.FC<StaticPageProps> = ({ title }) => {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-in fade-in duration-300">
      <h1 className="text-4xl font-bold text-zinc-900 dark:text-white mb-6">
        {title}
      </h1>
      
      <div className="prose dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300 space-y-6">
        <p className="text-lg leading-relaxed">
          Welcome to the <strong>{title}</strong> page of Videx News. This section contains important information regarding our platform, policies, and community guidelines.
        </p>
        
        <div className="bg-zinc-50 dark:bg-zinc-800/50 rounded-xl p-8 border border-zinc-200 dark:border-zinc-700/50 mt-8">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white mb-4">
            Overview
          </h2>
          <p className="mb-4 leading-relaxed">
            At Videx News, we are committed to providing a transparent, secure, and engaging experience for all our users. This document outlines our standard practices and core values as they pertain to {title.toLowerCase()}.
          </p>
          <p className="leading-relaxed">
            Please read this information carefully. If you have any questions or require further clarification, do not hesitate to reach out to our support team. We continuously update our documentation to reflect the evolving nature of our services and global standards.
          </p>
        </div>
        
        <h2 className="text-2xl font-semibold text-zinc-900 dark:text-white mt-10 mb-4">
          Detailed Information
        </h2>
        <p className="leading-relaxed">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
        </p>
        <ul className="list-disc pl-6 space-y-2 mt-4">
          <li>Ensuring highest quality of service and uptime.</li>
          <li>Maintaining user privacy and data security.</li>
          <li>Fostering a creative and respectful community.</li>
          <li>Providing comprehensive tools for creators and developers.</li>
        </ul>
        
        <p className="mt-8 text-sm text-zinc-500 dark:text-zinc-400">
          Last updated: August 2026. For inquiries, please contact admin@videxnews.com.
        </p>
      </div>
    </div>
  );
};
