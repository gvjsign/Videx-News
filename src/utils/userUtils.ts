import { useState, useEffect } from 'react';
import { Video } from '../types';

/**
 * Strips any designation, role, parenthetical title or suffix beside a user name.
 * e.g. "Suresh Varma (District Bureau Chief)" -> "Suresh Varma"
 * e.g. "Priyanka Rao (Senior Correspondent)" -> "Priyanka Rao"
 */
export function stripDesignation(name: string): string {
  if (!name) return '';
  return name
    .replace(/\s*\([^)]*\)/g, '') // remove parenthesized roles/designations
    .replace(/\s*-\s*(Bureau Chief|Reporter|Correspondent|Editor|Desk|Specialist|Director|Anchor|Admin|Member|Lead).*$/i, '')
    .trim();
}

const CHANNEL_CORRESPONDENTS: Record<string, { userName: string; userAvatar: string }> = {
  'ch-home': {
    userName: 'Alex Johnson',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
  'ch-user': {
    userName: 'Alex Johnson',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  },
};

const DEFAULT_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
];

/**
 * Returns User name and User profile image for any video without any designation.
 */
export function getVideoUserInfo(video: Partial<Video>): { userName: string; userAvatar: string } {
  // If video explicitly defines userName and userAvatar, use them (cleaned of designations)
  if (video.userName && video.userAvatar) {
    return { userName: stripDesignation(video.userName), userAvatar: video.userAvatar };
  }

  // If created by the current user or user home channel, prioritize local storage profile
  if (video.isCreatedByUser || video.channelId === 'ch-home' || video.channelId === 'ch-user' || video.channelName === 'Alex Johnson') {
    const localName = typeof window !== 'undefined' ? localStorage.getItem('videx_user_name') : null;
    const localAvatar = typeof window !== 'undefined' ? localStorage.getItem('videx_user_avatar') : null;
    return {
      userName: stripDesignation(localName || video.userName || 'Alex Johnson'),
      userAvatar: localAvatar || video.userAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    };
  }

  // Check known channel correspondents mapping
  if (video.channelId && CHANNEL_CORRESPONDENTS[video.channelId]) {
    const corr = CHANNEL_CORRESPONDENTS[video.channelId];
    return {
      userName: stripDesignation(video.userName || corr.userName),
      userAvatar: video.userAvatar || corr.userAvatar,
    };
  }

  // If video has channelName, build clean author name
  if (video.channelName) {
    let hash = 0;
    const str = (video.channelName || '') + (video.id || '');
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    const avatarIndex = Math.abs(hash) % DEFAULT_AVATARS.length;
    return {
      userName: stripDesignation(video.userName || video.channelName),
      userAvatar: video.userAvatar || DEFAULT_AVATARS[avatarIndex],
    };
  }

  return {
    userName: stripDesignation(video.userName || 'Alex Johnson'),
    userAvatar: video.userAvatar || DEFAULT_AVATARS[0],
  };
}

/**
 * React hook to reactively get User name and User avatar for a video,
 * responding to live profile updates.
 */
export function useVideoUser(video: Partial<Video>): { userName: string; userAvatar: string } {
  const [userInfo, setUserInfo] = useState(() => getVideoUserInfo(video));

  useEffect(() => {
    setUserInfo(getVideoUserInfo(video));

    const handleProfileUpdate = () => {
      setUserInfo(getVideoUserInfo(video));
    };

    window.addEventListener('videx_user_profile_updated', handleProfileUpdate);
    return () => {
      window.removeEventListener('videx_user_profile_updated', handleProfileUpdate);
    };
  }, [video.id, video.channelId, video.userName, video.userAvatar, video.isCreatedByUser]);

  return userInfo;
}

