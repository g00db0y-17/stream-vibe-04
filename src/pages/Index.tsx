import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import Layout from "@/components/Layout";
import VideoCard from "@/components/VideoCard";
import CategoryPills from "@/components/CategoryPills";
import { mockVideos, categories } from "@/data/mockVideos";

const Index = () => {
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const categoryParam = searchParams.get("category") || "All";
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);

  // Sync category from URL changes (e.g., sidebar clicks)
  React.useEffect(() => {
    setSelectedCategory(categoryParam);
  }, [categoryParam]);

  const filteredVideos = useMemo(() => {
    let videos = mockVideos;

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      videos = videos.filter(
        (v) =>
          v.title.toLowerCase().includes(q) ||
          v.channel.toLowerCase().includes(q) ||
          v.category.toLowerCase().includes(q)
      );
    }

    if (selectedCategory !== "All") {
      videos = videos.filter((v) => v.category === selectedCategory);
    }

    return videos;
  }, [searchQuery, selectedCategory]);

  return (
    <Layout>
      <div className="px-4 py-4 md:px-6">
        {/* Category pills */}
        <div className="mb-6">
          <CategoryPills
            categories={categories}
            selected={selectedCategory}
            onSelect={setSelectedCategory}
          />
        </div>

        {searchQuery && (
          <p className="mb-4 text-sm text-muted-foreground">
            Search results for "<span className="text-foreground">{searchQuery}</span>"
          </p>
        )}

        {/* Video grid */}
        {filteredVideos.length > 0 ? (
          <div className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredVideos.map((video, i) => (
              <VideoCard key={video.id} video={video} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-lg font-medium text-muted-foreground">No videos found</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or category</p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Index;
