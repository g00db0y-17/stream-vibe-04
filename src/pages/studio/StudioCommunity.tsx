import { Users, MessageCircle } from "lucide-react";

const StudioCommunity = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Community</h1>
      <p className="mt-1 text-sm text-muted-foreground">Engage with your audience</p>

      <div className="mt-8 flex flex-col items-center py-16">
        <Users className="h-16 w-16 text-muted-foreground" />
        <h2 className="mt-4 font-heading text-lg font-bold text-foreground">Build your community</h2>
        <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
          Connect with your subscribers through posts, polls, and updates. Community features help you build stronger relationships with your audience.
        </p>
        <div className="mt-6 flex gap-3">
          <button className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
            Create Post
          </button>
          <button className="rounded-full bg-secondary px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted">
            Create Poll
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudioCommunity;
