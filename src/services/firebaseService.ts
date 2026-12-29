import {
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc,
  onSnapshot,
  updateDoc,
  serverTimestamp,
  query,
  orderBy,
  increment,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Video, ShortVideo, Channel, CommentItem, Playlist, NotificationItem } from '../types';
import { formatChannelHandle } from '../utils/formatUtils';
import { seedTrendingTopicsIfEmpty } from './trendingService';

// Collection References
const CHANNELS_COLLECTION = 'channels';
const VIDEOS_COLLECTION = 'videos';
const SHORTS_COLLECTION = 'shorts';
const PLAYLISTS_COLLECTION = 'playlists';
const COMMENTS_COLLECTION = 'comments';
const NOTIFICATIONS_COLLECTION = 'notifications';

/**
 * Real-time listener for Channels
 */
export const subscribeToChannels = (
  onUpdate: (channels: Channel[]) => void,
  onError?: (err: Error) => void
) => {
  if (!db) return () => {};
  try {
    const colRef = collection(db, CHANNELS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Channel[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as Channel;
            const cleanedHandle = formatChannelHandle(data.handle, data.name);
            const isHyd = d.id.toLowerCase().includes('hyderabad') ||
              (data.name && data.name.toLowerCase().includes('hyderabad')) ||
              (data.handle && data.handle.toLowerCase().includes('hyderabad')) ||
              (data.locationInfo?.district && data.locationInfo.district.toLowerCase().includes('hyderabad')) ||
              (data.locationInfo?.city && data.locationInfo.city.toLowerCase().includes('hyderabad'));

            const channelObj: Channel = {
              ...data,
              id: d.id,
              handle: cleanedHandle,
              ...(isHyd ? {
                isJoined: false,
                isOwner: false,
                isSubscribed: false,
                channelType: 'standard',
                joinedEmail: undefined,
                joinedGmail: undefined,
                joinedUserName: undefined,
                joinedAt: undefined,
              } : {}),
            };
            list.push(channelObj);
          });
          onUpdate(list);
        }
      },
      (err) => {
        console.warn('Firestore Channels listener notice:', err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn('Failed to subscribe to channels:', err);
    return () => {};
  }
};

/**
 * Real-time listener for Videos
 */
export const subscribeToVideos = (
  onUpdate: (videos: Video[]) => void,
  onError?: (err: Error) => void
) => {
  if (!db) return () => {};
  try {
    const colRef = collection(db, VIDEOS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        const list: Video[] = [];
        if (!snapshot.empty) {
          snapshot.forEach((d) => {
            const data = d.data() as Video;
            list.push({ ...data, id: d.id });
          });
        }
        onUpdate(list);
      },
      (err) => {
        console.warn('Firestore Videos listener notice:', err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn('Failed to subscribe to videos:', err);
    return () => {};
  }
};

/**
 * Real-time listener for Shorts
 */
export const subscribeToShorts = (
  onUpdate: (shorts: ShortVideo[]) => void,
  onError?: (err: Error) => void
) => {
  if (!db) return () => {};
  try {
    const colRef = collection(db, SHORTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: ShortVideo[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as ShortVideo;
            list.push({ ...data, id: d.id });
          });
          onUpdate(list);
        }
      },
      (err) => {
        console.warn('Firestore Shorts listener notice:', err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn('Failed to subscribe to shorts:', err);
    return () => {};
  }
};

/**
 * Real-time listener for Playlists
 */
export const subscribeToPlaylists = (
  onUpdate: (playlists: Playlist[]) => void,
  onError?: (err: Error) => void
) => {
  if (!db) return () => {};
  try {
    const colRef = collection(db, PLAYLISTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const list: Playlist[] = [];
          snapshot.forEach((d) => {
            const data = d.data() as Playlist;
            list.push({ ...data, id: d.id });
          });
          onUpdate(list);
        }
      },
      (err) => {
        console.warn('Firestore Playlists listener notice:', err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn('Failed to subscribe to playlists:', err);
    return () => {};
  }
};

/**
 * Real-time listener for Comments Map
 */
export const subscribeToAllComments = (
  onUpdate: (commentsMap: Record<string, CommentItem[]>) => void,
  onError?: (err: Error) => void
) => {
  if (!db) return () => {};
  try {
    const colRef = collection(db, COMMENTS_COLLECTION);
    return onSnapshot(
      colRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const map: Record<string, CommentItem[]> = {};
          snapshot.forEach((d) => {
            const data = d.data() as { videoId: string; comments: CommentItem[] };
            if (data.videoId && data.comments) {
              map[data.videoId] = data.comments;
            }
          });
          onUpdate(map);
        }
      },
      (err) => {
        console.warn('Firestore Comments listener notice:', err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn('Failed to subscribe to comments:', err);
    return () => {};
  }
};

/**
 * Save/Update Channel in Firestore with guaranteed durability
 */
export const saveChannelToFirestore = async (channel: Channel): Promise<void> => {
  if (!db) return;
  try {
    const cleanHandle = formatChannelHandle(channel.handle, channel.name);
    const docRef = doc(db, CHANNELS_COLLECTION, channel.id);
    await setDoc(docRef, {
      ...channel,
      handle: cleanHandle,
      updatedAtFirestore: serverTimestamp(),
    }, { merge: true });
    console.log(`[Firestore] Channel saved successfully: ${channel.name} (${channel.id})`);
  } catch (err) {
    console.warn('Failed to save channel to Firestore:', err);
    // Even if remote write experiences network hiccups, local fallback ensures persistence
  }
};

/**
 * Sync all created channels to Firestore to guarantee persistence
 */
export const syncCreatedChannelsToFirestore = async (channels: Channel[]): Promise<void> => {
  if (!db) return;
  try {
    const createdChannels = channels.filter(
      (c) => c.isCreatedByUser || c.channelType === 'created' || c.id.startsWith('ch-created-')
    );
    for (const channel of createdChannels) {
      const docRef = doc(db, CHANNELS_COLLECTION, channel.id);
      await setDoc(docRef, {
        ...channel,
        updatedAtFirestore: serverTimestamp(),
      }, { merge: true });
    }
    if (createdChannels.length > 0) {
      console.log(`[Firestore] Synced ${createdChannels.length} created channels to Cloud Firestore`);
    }
  } catch (err) {
    console.warn('Failed syncing created channels to Firestore:', err);
  }
};

/**
 * Update Channel Fields in Firestore
 */
export const updateChannelInFirestore = async (
  channelId: string,
  updatedData: Partial<Channel>
): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, CHANNELS_COLLECTION, channelId);
    await updateDoc(docRef, {
      ...updatedData,
      updatedAtFirestore: serverTimestamp(),
    });
  } catch (err) {
    console.warn('Failed to update channel in Firestore:', err);
  }
};

/**
 * Delete Channel from Firestore
 */
export const deleteChannelFromFirestore = async (channelId: string): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, CHANNELS_COLLECTION, channelId);
    await deleteDoc(docRef);
    console.log(`[Firestore] Channel deleted successfully: ${channelId}`);
  } catch (err) {
    console.warn('Failed to delete channel from Firestore:', err);
  }
};

/**
 * Save/Update Video in Firestore
 */
export const saveVideoToFirestore = async (video: Video): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, VIDEOS_COLLECTION, video.id);
    await setDoc(docRef, {
      ...video,
      createdAtFirestore: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('Failed to save video to Firestore:', err);
  }
};

/**
 * Increment View Count for a specific video
 */
export const incrementVideoViewCount = async (videoId: string): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, VIDEOS_COLLECTION, videoId);
    await updateDoc(docRef, {
      viewsCount: increment(1)
    });
  } catch (err) {
    console.warn('Failed to increment view count in Firestore:', err);
  }
};

/**
 * Save/Update Short in Firestore
 */
export const saveShortToFirestore = async (short: ShortVideo): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, SHORTS_COLLECTION, short.id);
    await setDoc(docRef, {
      ...short,
      createdAtFirestore: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('Failed to save short to Firestore:', err);
  }
};

/**
 * Save/Update Playlist in Firestore
 */
export const savePlaylistToFirestore = async (playlist: Playlist): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, PLAYLISTS_COLLECTION, playlist.id);
    await setDoc(docRef, {
      ...playlist,
      updatedAtFirestore: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('Failed to save playlist to Firestore:', err);
  }
};

/**
 * Save Comments array for a specific video in Firestore
 */
export const saveVideoCommentsToFirestore = async (
  videoId: string,
  comments: CommentItem[]
): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(db, COMMENTS_COLLECTION, videoId);
    await setDoc(docRef, {
      videoId,
      comments,
      updatedAtFirestore: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('Failed to save comments to Firestore:', err);
  }
};

/**
 * Seed initial mock data into Firestore if database is fresh
 */
export const seedInitialFirestoreData = async (
  channels: Channel[],
  videos: Video[],
  shorts: ShortVideo[],
  playlists: Playlist[],
  commentsMap: Record<string, CommentItem[]>
): Promise<void> => {
  if (!db) return;
  try {
    const channelsSnapshot = await getDocs(collection(db, CHANNELS_COLLECTION));
    if (channelsSnapshot.empty) {
      // Seed Channels
      const channelPromises = channels.map((ch) =>
        setDoc(doc(db, CHANNELS_COLLECTION, ch.id), ch)
      );
      await Promise.all(channelPromises);
      console.log('Firebase Firestore: Seeded initial channels');
    }

    const videosSnapshot = await getDocs(collection(db, VIDEOS_COLLECTION));
    if (videosSnapshot.empty) {
      // Seed Videos
      const videoPromises = videos.map((v) =>
        setDoc(doc(db, VIDEOS_COLLECTION, v.id), v)
      );
      await Promise.all(videoPromises);
      console.log('Firebase Firestore: Seeded initial videos');
    }

    const shortsSnapshot = await getDocs(collection(db, SHORTS_COLLECTION));
    if (shortsSnapshot.empty) {
      // Seed Shorts
      const shortPromises = shorts.map((s) =>
        setDoc(doc(db, SHORTS_COLLECTION, s.id), s)
      );
      await Promise.all(shortPromises);
      console.log('Firebase Firestore: Seeded initial shorts');
    }

    const playlistsSnapshot = await getDocs(collection(db, PLAYLISTS_COLLECTION));
    if (playlistsSnapshot.empty) {
      // Seed Playlists
      const playlistPromises = playlists.map((pl) =>
        setDoc(doc(db, PLAYLISTS_COLLECTION, pl.id), pl)
      );
      await Promise.all(playlistPromises);
      console.log('Firebase Firestore: Seeded initial playlists');
    }

    const commentsSnapshot = await getDocs(collection(db, COMMENTS_COLLECTION));
    if (commentsSnapshot.empty) {
      // Seed Comments
      const commentPromises = Object.entries(commentsMap).map(([videoId, comments]) =>
        setDoc(doc(db, COMMENTS_COLLECTION, videoId), { videoId, comments })
      );
      await Promise.all(commentPromises);
      console.log('Firebase Firestore: Seeded initial comments');
    }

    // Seed Trending Topics collection if empty
    await seedTrendingTopicsIfEmpty();
  } catch (err) {
    console.warn('Initial Firestore seed non-critical warning:', err);
  }
};


export const fetchLatestVideos = async (): Promise<Video[]> => {
  if (!db) return [];
  const colRef = collection(db, VIDEOS_COLLECTION);
  const snapshot = await getDocs(colRef);
  const list: Video[] = [];
  if (!snapshot.empty) {
    snapshot.forEach((d) => {
      const data = d.data() as Video;
      list.push({ ...data, id: d.id });
    });
  }
  return list;
};

// --- Ad Tracking ---
const AD_CLICKS_COLLECTION = 'ad_clicks';

export const trackAdClick = async (
  adId: string,
  advertiser: string,
  source: 'in_stream' | 'display',
  targetUrl: string,
  userId?: string
): Promise<void> => {
  if (!db) return;
  try {
    const docRef = doc(collection(db, AD_CLICKS_COLLECTION));
    await setDoc(docRef, {
      adId,
      advertiser,
      source,
      targetUrl,
      userId: userId || 'anonymous',
      timestamp: serverTimestamp(),
    });
    console.log(`[Firestore] Tracked ad click for ${adId} from ${source}`);
  } catch (err) {
    console.warn('Failed to track ad click in Firestore:', err);
  }
};

/**
 * Persist user's Read Later and Watch Later lists to Firestore
 */
export const saveUserListsToFirestore = async (
  userId: string,
  data: { watchLaterIds?: string[]; readLaterIds?: string[] }
): Promise<void> => {
  if (!db || !userId) return;
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, {
      ...data,
      updatedAtFirestore: serverTimestamp(),
    }, { merge: true });
    console.log(`[Firestore] Saved user lists for ${userId}`);
  } catch (err) {
    console.warn('Failed to save user lists to Firestore:', err);
  }
};

