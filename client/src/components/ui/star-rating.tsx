import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  rating: number;
  maxRating?: number;
  size?: "sm" | "md" | "lg";
  showValue?: boolean;
  className?: string;
}

export function StarRating({ 
  rating, 
  maxRating = 5, 
  size = "md", 
  showValue = false,
  className 
}: StarRatingProps) {
  const stars = Array.from({ length: maxRating }, (_, i) => {
    const starValue = i + 1;
    const isFilled = starValue <= rating;
    const isHalfFilled = starValue - 0.5 <= rating && starValue > rating;

    return (
      <div key={i} className="relative">
        <Star
          className={cn(
            "text-gray-300",
            size === "sm" && "h-3 w-3",
            size === "md" && "h-4 w-4",
            size === "lg" && "h-5 w-5"
          )}
        />
        {(isFilled || isHalfFilled) && (
          <Star
            className={cn(
              "absolute top-0 left-0 text-yellow-400 fill-yellow-400",
              size === "sm" && "h-3 w-3",
              size === "md" && "h-4 w-4",
              size === "lg" && "h-5 w-5",
              isHalfFilled && "w-1/2 overflow-hidden"
            )}
          />
        )}
      </div>
    );
  });

  return (
    <div className={cn("flex items-center space-x-1", className)} data-testid="star-rating">
      <div className="flex space-x-0.5">{stars}</div>
      {showValue && (
        <span className={cn(
          "text-muted-foreground",
          size === "sm" && "text-xs",
          size === "md" && "text-sm",
          size === "lg" && "text-base"
        )}>
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
