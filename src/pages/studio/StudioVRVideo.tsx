import { Compass, Eye, Smartphone, Upload, Info } from "lucide-react";

const StudioVRVideo = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">VR & 360° Video</h1>
      <p className="mt-1 text-sm text-muted-foreground">Create immersive video experiences</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Compass className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 font-semibold text-foreground">360° Videos</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
          <p className="text-xs text-muted-foreground">uploaded</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Eye className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 font-semibold text-foreground">VR Views</p>
          <p className="mt-1 text-2xl font-bold text-foreground">0</p>
          <p className="text-xs text-muted-foreground">total views</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Smartphone className="h-5 w-5 text-primary" />
          </div>
          <p className="mt-3 font-semibold text-foreground">Mobile Gyroscope</p>
          <p className="mt-1 text-2xl font-bold text-foreground">Supported</p>
          <p className="text-xs text-muted-foreground">for immersive viewing</p>
        </div>
      </div>

      {/* Upload Section */}
      <div className="mt-6 rounded-xl border-2 border-dashed border-border p-12 text-center">
        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
        <h2 className="mt-4 font-heading text-lg font-bold text-foreground">Upload VR / 360° Video</h2>
        <p className="mt-2 max-w-md mx-auto text-sm text-muted-foreground">
          Upload equirectangular 360° videos or stereoscopic VR content. Supported formats: MP4, WebM (with 360 metadata).
        </p>
        <button className="mt-4 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          Upload VR Video
        </button>
      </div>

      {/* Info */}
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <div className="flex items-start gap-3">
          <Info className="h-5 w-5 shrink-0 text-primary mt-0.5" />
          <div>
            <h3 className="font-semibold text-foreground">VR Video Guidelines</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>• Upload equirectangular format for 360° videos</li>
              <li>• Recommended resolution: 4K (3840x1920) or higher</li>
              <li>• Include spatial audio for full immersion</li>
              <li>• Tag videos as "360" or "VR" for discovery</li>
              <li>• Mobile users can use gyroscope for natural viewing</li>
              <li>• Desktop users can click and drag to look around</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Your VR Videos */}
      <div className="mt-6">
        <h2 className="font-heading text-lg font-bold text-foreground">Your VR Videos</h2>
        <div className="mt-4 flex flex-col items-center py-12 rounded-xl border border-border">
          <Compass className="h-12 w-12 text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No VR videos uploaded yet</p>
          <p className="text-xs text-muted-foreground">Upload your first 360° or VR video to get started</p>
        </div>
      </div>
    </div>
  );
};

export default StudioVRVideo;
