import "../styles/loadingStateImages.css";

type LoadingStateImagesProps = {
  className?: string;
  textContent?: string;
};

export function LoadingStateImages({
  className,
  textContent,
}: LoadingStateImagesProps) {
  return (
    <div className={`loading-state-images ${className ?? ""}`}>
      <p className={`loading-state-images-text ${className ?? ""}`}>{textContent ?? "Loading..."}</p>
    </div>
  );
}
