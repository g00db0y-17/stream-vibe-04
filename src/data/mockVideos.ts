export interface Video {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
  channelAvatar: string;
  views: string;
  uploadedAt: string;
  duration: string;
  category: string;
  videoUrl: string;
  description: string;
  likes: number;
  isVerified?: boolean;
}

export const categories = [
  "All",
  "Trending",
  "Music",
  "Gaming",
  "Cooking",
  "Travel",
  "Tech",
  "Nature",
  "Education",
  "Sports",
];
