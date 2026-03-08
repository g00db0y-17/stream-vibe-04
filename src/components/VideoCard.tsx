import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { Video } from "@/data/mockVideos";

interface VideoCardProps {
  video: Video;
  index?: number;
}

const VideoCard = ({ video, index = 0 }: VideoCardProps) => {
  const [duration, setDuration] = useState(video.duration);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // If duration is missing/0:00 and we have a real video URL, load metadata to get duration
  useEffect(() => {
    if (
      (!video.duration || video.duration === "0:00") &&
      video.videoUrl &&
      video.videoUrl.startsWith("http")
    ) {
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.crossOrigin = "anonymous";
      vid.onloadedmetadata = () => {
        const secs = vid.duration;
        if (secs && isFinite(secs)) {
          const h = Math.floor(secs / 3600);
          const m = Math.floor((secs % 3600) / 60);
          const s = Math.floor(secs % 60);
          const formatted = h > 0
            ? `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`
            : `${m}:${s.toString().padStart(2, "0")}`;
          setDuration(formatted);
        }
        URL.revokeObjectURL(vid.src);
      };
      vid.src = video.videoUrl;
    }
  }, [video.videoUrl, video.duration]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
    >
      <Link to={`/watch/${video.id}`} className="group block">
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden rounded-xl bg-secondary">
          <img
            src={video.thumbnail}
            alt={video.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* Duration badge */}
          <span className="absolute bottom-2 right-2 rounded-md bg-background/90 px-1.5 py-0.5 text-xs font-medium text-foreground backdrop-blur-sm">
            {duration || "0:00"}
          </span>
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-primary/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </div>

        {/* Info */}
        <div className="mt-3 flex gap-3">
          <img
            src={video.channelAvatar}
            alt={video.channel}
            className="h-9 w-9 shrink-0 rounded-full bg-secondary object-cover"
          />
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
              {video.title}
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">{video.channel}</p>
            <p className="text-xs text-muted-foreground">
              {video.views} · {video.uploadedAt}
            </p>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default VideoCard;
