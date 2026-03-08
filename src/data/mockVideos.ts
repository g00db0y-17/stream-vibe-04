import thumb1 from "@/assets/thumb-1.jpg";
import thumb2 from "@/assets/thumb-2.jpg";
import thumb3 from "@/assets/thumb-3.jpg";
import thumb4 from "@/assets/thumb-4.jpg";
import thumb5 from "@/assets/thumb-5.jpg";
import thumb6 from "@/assets/thumb-6.jpg";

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

const avatarUrl = (seed: string) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(seed)}&backgroundColor=e53935&textColor=ffffff`;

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

export const mockVideos: Video[] = [
  {
    id: "1",
    title: "Neon Cities: The Future of Urban Living",
    thumbnail: thumb1,
    channel: "FutureVision",
    channelAvatar: avatarUrl("FutureVision"),
    views: "2.4M views",
    uploadedAt: "3 days ago",
    duration: "14:32",
    category: "Tech",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    description: "Explore how futuristic cities are being designed with cutting-edge technology, sustainable architecture, and neon-lit streets that redefine urban living.",
    likes: 48200,
  },
  {
    id: "2",
    title: "Mastering Gourmet Cooking at Home",
    thumbnail: thumb2,
    channel: "Chef Academy",
    channelAvatar: avatarUrl("Chef Academy"),
    views: "890K views",
    uploadedAt: "1 week ago",
    duration: "22:15",
    category: "Cooking",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    description: "Learn professional cooking techniques from world-class chefs. This episode covers plating, seasoning, and the art of flavor balance.",
    likes: 23100,
  },
  {
    id: "3",
    title: "Summit Seekers: Conquering the World's Peaks",
    thumbnail: thumb3,
    channel: "Adventure Pulse",
    channelAvatar: avatarUrl("Adventure Pulse"),
    views: "1.8M views",
    uploadedAt: "5 days ago",
    duration: "18:47",
    category: "Travel",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    description: "Follow a team of mountaineers as they tackle some of the most challenging peaks on the planet, from the Himalayas to the Andes.",
    likes: 56700,
  },
  {
    id: "4",
    title: "Building the Ultimate Dev Setup in 2024",
    thumbnail: thumb4,
    channel: "TechStack",
    channelAvatar: avatarUrl("TechStack"),
    views: "1.2M views",
    uploadedAt: "2 weeks ago",
    duration: "25:03",
    category: "Tech",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    description: "Everything you need to build the perfect developer workspace: monitors, keyboards, lighting, and the best software tools for productivity.",
    likes: 34500,
  },
  {
    id: "5",
    title: "Electronic Nights: Best Festival Moments",
    thumbnail: thumb5,
    channel: "BeatDrops",
    channelAvatar: avatarUrl("BeatDrops"),
    views: "3.1M views",
    uploadedAt: "1 day ago",
    duration: "31:20",
    category: "Music",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    description: "Relive the most electrifying moments from the world's biggest electronic music festivals. Epic drops, insane crowds, and pure energy.",
    likes: 89300,
  },
  {
    id: "6",
    title: "Deep Blue: Secrets of the Coral Reef",
    thumbnail: thumb6,
    channel: "Ocean Explorer",
    channelAvatar: avatarUrl("Ocean Explorer"),
    views: "650K views",
    uploadedAt: "4 days ago",
    duration: "19:55",
    category: "Nature",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    description: "Dive into the mesmerizing world beneath the waves. Discover the vibrant ecosystems of coral reefs and the marine life that calls them home.",
    likes: 18400,
  },
  {
    id: "7",
    title: "Speed Cooking Challenge: 5 Meals in 30 Minutes",
    thumbnail: thumb2,
    channel: "Chef Academy",
    channelAvatar: avatarUrl("Chef Academy"),
    views: "1.5M views",
    uploadedAt: "6 days ago",
    duration: "28:10",
    category: "Cooking",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    description: "Can you make 5 complete meals in just 30 minutes? Watch as our chef takes on this incredible speed cooking challenge.",
    likes: 41200,
  },
  {
    id: "8",
    title: "Lost Temples of the Amazon Rainforest",
    thumbnail: thumb3,
    channel: "Adventure Pulse",
    channelAvatar: avatarUrl("Adventure Pulse"),
    views: "2.1M views",
    uploadedAt: "2 days ago",
    duration: "35:42",
    category: "Travel",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    description: "Journey deep into the Amazon to uncover ancient temples hidden for centuries. A breathtaking expedition into the unknown.",
    likes: 67800,
  },
];
