import "../styles/fallBackPosterImage.css";

type FallBackPosterImageProps = {
  className?: string;
  compact?: boolean ;
  textContent?: string;
};

export function FallBackPosterImage({ className, compact = false, textContent }: FallBackPosterImageProps) {
  return (
    <div className={`poster-fallback ${className || ""}`} aria-hidden="true">
     {!compact && <span className="poster-fallback-main-text">BOXIME</span>} 
      <span className="poster-fallback-secondary-text">{textContent || "No poster available"}</span>
    </div>
  );
}
