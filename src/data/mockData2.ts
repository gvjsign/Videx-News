import { Video, ShortVideo, Channel, CommentItem, Playlist, NotificationItem, BreakingNewsItem } from "../types";

export const INITIAL_CATEGORIES: string[] = [
  "All",
  "Agriculture",
  "Automobiles",
  "Business",
  "Careers",
  "Culture",
  "Entertainment",
  "Environment",
  "Family",
  "Fashion",
  "Finance",
  "Food",
  "Government",
  "Health",
  "Heritage",
  "Lifestyle",
  "Local Markets",
  "Politics",
  "Realestate",
  "Religion",
  "Science",
  "Shopping",
  "Sports",
  "Technology",
  "Tourism",
  "Travel",
  "Weather",
  "Youth"
];

export const HOME_CHANNEL: Channel = {
  "id": "ch-home",
  "name": "My Channel",
  "handle": "@mychannel",
  "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
  "bannerUrl": "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1600&auto=format&fit=crop&q=80",
  "subscribers": "5.2K",
  "subscribersCount": 5200,
  "videosCount": 16,
  "description": "",
  "isVerified": true,
  "isSubscribed": false,
  "isJoined": false,
  "isOwner": false,
  "joinedDate": "Jan 1, 2024",
  "channelType": "standard",
  "isCreatedByUser": false,
  "locationInfo": {
    "country": "IN",
    "state": "Andhra Pradesh",
    "district": "West Godavari",
    "city": "Tadepalligudem"
  }
};

export const INITIAL_CHANNELS: Channel[] = [];

// Append to INITIAL_VIDEOS if it exists? No, it's safer to just inject them into RAW_INITIAL_VIDEOS. 
// I'll use a script to inject them into the RAW_INITIAL_VIDEOS array.
