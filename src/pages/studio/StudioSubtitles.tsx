import { Subtitles, Upload } from "lucide-react";

const StudioSubtitles = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Subtitles</h1>
      <p className="mt-1 text-sm text-muted-foreground">Manage subtitles and captions for your videos</p>

      <div className="mt-8 flex flex-col items-center py-16">
        <Subtitles className="h-16 w-16 text-muted-foreground" />
        <h2 className="mt-4 font-heading text-lg font-bold text-foreground">No subtitles yet</h2>
        <p className="mt-2 max-w-md text-center text-sm text-muted-foreground">
          Adding subtitles makes your content accessible to a wider audience. Upload subtitle files or use auto-generated captions.
        </p>
        <button className="mt-6 flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90">
          <Upload className="h-4 w-4" />
          Upload Subtitles
        </button>
      </div>
    </div>
  );
};

export default StudioSubtitles;
