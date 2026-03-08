import { ShieldCheck, CheckCircle } from "lucide-react";

const StudioDetection = () => {
  return (
    <div>
      <h1 className="font-heading text-2xl font-bold text-foreground">Content Detection</h1>
      <p className="mt-1 text-sm text-muted-foreground">Monitor your content for copyright and policy issues</p>

      <div className="mt-6 rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-3">
          <CheckCircle className="h-8 w-8 text-green-400" />
          <div>
            <h2 className="font-heading text-base font-bold text-foreground">All Clear</h2>
            <p className="text-sm text-muted-foreground">
              No content issues detected on your channel. We automatically scan your videos for potential copyright or policy violations.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-border bg-card p-6">
        <h3 className="font-heading text-base font-bold text-foreground">How it works</h3>
        <ul className="mt-3 space-y-3">
          {[
            "Videos are automatically scanned after upload",
            "We check for copyrighted music, images, and video content",
            "If issues are found, you'll be notified here",
            "You can dispute false claims through the Copyright section",
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default StudioDetection;
