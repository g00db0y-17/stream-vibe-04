import { Brain, TrendingUp, TrendingDown, Minus, MessageCircle, BarChart3, Smile, Frown, Meh } from "lucide-react";

const sentimentData = [
  { video: "React Tutorial for Beginners", positive: 78, neutral: 15, negative: 7, comments: 245 },
  { video: "Building a Full Stack App", positive: 85, neutral: 10, negative: 5, comments: 189 },
  { video: "JavaScript Tips & Tricks", positive: 62, neutral: 25, negative: 13, comments: 312 },
];

const StudioSentimentAI = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Audience Sentiment AI</h1>
      <p className="mt-1 text-sm text-muted-foreground">AI-powered analysis of viewer reactions and engagement</p>

      {/* Overview Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Smile className="h-5 w-5 text-green-500" />
            <p className="text-sm text-muted-foreground">Positive</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-green-500">75%</p>
          <p className="flex items-center gap-1 text-xs text-green-500"><TrendingUp className="h-3 w-3" /> +3% this week</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Meh className="h-5 w-5 text-yellow-500" />
            <p className="text-sm text-muted-foreground">Neutral</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-yellow-500">17%</p>
          <p className="flex items-center gap-1 text-xs text-muted-foreground"><Minus className="h-3 w-3" /> No change</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <Frown className="h-5 w-5 text-red-500" />
            <p className="text-sm text-muted-foreground">Negative</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-red-500">8%</p>
          <p className="flex items-center gap-1 text-xs text-green-500"><TrendingDown className="h-3 w-3" /> -2% this week</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <p className="text-sm text-muted-foreground">Analyzed</p>
          </div>
          <p className="mt-2 text-2xl font-bold text-foreground">746</p>
          <p className="text-xs text-muted-foreground">comments this week</p>
        </div>
      </div>

      {/* Per Video Breakdown */}
      <div className="mt-6">
        <h2 className="font-heading text-lg font-bold text-foreground">Per Video Sentiment</h2>
        <div className="mt-4 space-y-3">
          {sentimentData.map((video) => (
            <div key={video.video} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-foreground">{video.video}</h3>
                <span className="text-xs text-muted-foreground">{video.comments} comments</span>
              </div>
              <div className="mt-3 flex h-3 overflow-hidden rounded-full">
                <div className="bg-green-500" style={{ width: `${video.positive}%` }} />
                <div className="bg-yellow-500" style={{ width: `${video.neutral}%` }} />
                <div className="bg-red-500" style={{ width: `${video.negative}%` }} />
              </div>
              <div className="mt-2 flex gap-4 text-xs">
                <span className="flex items-center gap-1 text-green-500"><Smile className="h-3 w-3" /> {video.positive}%</span>
                <span className="flex items-center gap-1 text-yellow-500"><Meh className="h-3 w-3" /> {video.neutral}%</span>
                <span className="flex items-center gap-1 text-red-500"><Frown className="h-3 w-3" /> {video.negative}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Insights */}
      <div className="mt-6 rounded-xl border border-primary/30 bg-primary/5 p-5">
        <div className="flex items-start gap-3">
          <Brain className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div>
            <h3 className="font-semibold text-foreground">AI Insights</h3>
            <ul className="mt-2 space-y-2 text-sm text-muted-foreground">
              <li>• Your audience responds most positively to tutorial-style content</li>
              <li>• Videos under 15 minutes receive 20% more positive reactions</li>
              <li>• Engagement peaks when you respond to comments within the first hour</li>
              <li>• Negative sentiment is lowest on weekend uploads</li>
              <li>• Consider adding more code examples — they drive the most positive comments</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudioSentimentAI;
