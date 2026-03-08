import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategoryPillsProps {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
}

const CategoryPills = ({ categories, selected, onSelect }: CategoryPillsProps) => {
  const ref = useRef<HTMLDivElement>(null);

  const scroll = (dir: "left" | "right") => {
    ref.current?.scrollBy({ left: dir === "left" ? -200 : 200, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <button
        onClick={() => scroll("left")}
        className="absolute -left-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-background/80 p-1 shadow backdrop-blur-sm hover:bg-secondary md:flex"
      >
        <ChevronLeft className="h-4 w-4 text-foreground" />
      </button>

      <div
        ref={ref}
        className="flex gap-2 overflow-x-auto scrollbar-hide px-1 py-1"
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => onSelect(cat)}
            className={cn(
              "shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              selected === cat
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-muted"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      <button
        onClick={() => scroll("right")}
        className="absolute -right-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full bg-background/80 p-1 shadow backdrop-blur-sm hover:bg-secondary md:flex"
      >
        <ChevronRight className="h-4 w-4 text-foreground" />
      </button>
    </div>
  );
};

export default CategoryPills;
