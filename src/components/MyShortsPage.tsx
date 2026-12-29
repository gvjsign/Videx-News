import React, { useMemo } from 'react';
import { ShortVideo, Channel } from '../types';
import { MyShortsSection } from './MyShortsSection';
import { getMyShorts } from '../utils/videoTiers';
import { Sparkles, Plus, Eye, Heart, Film, ArrowUpRight } from 'lucide-react';

interface MyShortsPageProps {
  shorts: ShortVideo[];
  channels: Channel[];
  currentUser?: any;
  onOpenUpload: (type: 'video' | 'short') => void;
  onSelectShort?: (short: ShortVideo) => void;
}

export const MyShortsPage: React.FC<MyShortsPageProps> = ({
  shorts,
  channels,
  currentUser,
  onOpenUpload,
  onSelectShort,
}) => {
  const joinedChannel = useMemo(() => {
    const localJoinedChannelId = localStorage.getItem('videx_joined_channel_id') || localStorage.getItem('videx_joined_channel');
    if (localJoinedChannelId) {
      const found = channels.find((c) => c.id === localJoinedChannelId);
      if (found) return found;
    }
    return (
      channels.find((c) => c.isJoined) ||
      channels.find((c) => c.id === 'ch-home') ||
      channels[0]
    );
  }, [channels]);

  // Retrieve all shorts uploaded by the user
  const userUploadedShorts = useMemo(() => {
    const computed = getMyShorts(shorts, joinedChannel?.id || 'ch-home', currentUser);
    const seenIds = new Set<string>();
    const results: ShortVideo[] = [];

    // Prioritize directly user-flagged shorts and computed list
    for (const s of shorts) {
      if (!s || !s.id || seenIds.has(s.id)) continue;
      if (
        s.isCreatedByUser ||
        s.id.startsWith('short-sample-') ||
        s.id.startsWith('short-upload-') ||
        s.id.startsWith('short-wg-') ||
        (currentUser && s.userName === currentUser.displayName) ||
        s.userName === 'Alex Johnson' ||
        s.userName === 'West Godavari' ||
        s.userName === 'Tadepalligudem' ||
        s.userName === 'gvksign' ||
        s.channelName === 'West Godavari' ||
        s.channelName === 'Tadepalligudem' ||
        s.channelName === 'Alex Johnson'
      ) {
        seenIds.add(s.id);
        results.push(s);
      }
    }

    for (const s of computed) {
      if (!seenIds.has(s.id)) {
        seenIds.add(s.id);
        results.push(s);
      }
    }

    return results;
  }, [shorts, joinedChannel, currentUser]);

  // Aggregate metrics
  const totalViews = useMemo(() => {
    return userUploadedShorts.reduce((sum, s) => sum + (s.likes * 14 || 0), 0);
  }, [userUploadedShorts]);

  const totalLikes = useMemo(() => {
    return userUploadedShorts.reduce((sum, s) => sum + (s.likes || 0), 0);
  }, [userUploadedShorts]);

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-6 animate-in fade-in duration-300 space-y-6">
      {/* Main Shorts Grid Section */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 sm:p-6 shadow-xs">
        <MyShortsSection
          shorts={userUploadedShorts}
          channelName={joinedChannel?.name || 'My Channel'}
          title="All Uploaded Shorts"
          description="Browse and manage all shorts published by your account."
          showCreateButton={true}
          onOpenUpload={onOpenUpload}
          onSelectShort={onSelectShort}
        />
      </div>
    </div>
  );
};
