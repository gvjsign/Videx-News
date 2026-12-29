import React from 'react';

interface TrendingTopicsDashboardProps {
  onSelectTopic?: (topic: string) => void;
  onNavigate?: (section: string) => void;
}

export const TrendingTopicsDashboard: React.FC<TrendingTopicsDashboardProps> = () => {
  // Top 5 Trending News Topics section removed per user request
  return null;
};
