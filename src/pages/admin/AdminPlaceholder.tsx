import { Settings } from "lucide-react";

interface AdminPlaceholderProps {
  title: string;
  description: string;
}

const AdminPlaceholder = ({ title, description }: AdminPlaceholderProps) => (
  <div>
    <h1 className="font-heading text-2xl font-bold text-foreground">{title}</h1>
    <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    <div className="mt-12 flex flex-col items-center py-12 rounded-xl border border-dashed border-border">
      <Settings className="h-16 w-16 text-muted-foreground/30" />
      <p className="mt-4 font-heading text-lg font-bold text-foreground">Configuration Panel</p>
      <p className="mt-1 text-sm text-muted-foreground max-w-md text-center">
        This section is ready for configuration. Settings and data will be managed through the admin panel.
      </p>
    </div>
  </div>
);

export default AdminPlaceholder;
