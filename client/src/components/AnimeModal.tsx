import { useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import rehypeSanitize from "rehype-sanitize";
import type { AniListAnime } from "../types/anime";

type AnimeModalProps = {
  anime: AniListAnime;
  onClose: () => void;
};

function AnimeModal({ anime, onClose }: AnimeModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const modal = modalRef.current;

      if (!modal) {
        return;
      }

      const focusableElements = modal.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        return;
      }

      if (focusableElements.length === 1) {
        event.preventDefault();
        focusableElements[0].focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
      } else if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const title = anime.title.english ?? anime.title.romaji;

  return (
    <div className="anime-modal-overlay" onClick={onClose}>
      <div
        ref={modalRef}
        className="anime-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          className="modal-close"
          autoFocus
          type="button"
          onClick={onClose}
          aria-label="Close anime details"
        >
          &times;
        </button>

        <img
          className="modal-poster"
          src={anime.coverImage.extraLarge || anime.coverImage.large}
          alt={`Cover of ${title}`}
          onLoad={(event) => {
            console.log("Loaded image URL:", event.currentTarget.src);
            console.log("Image dimensions:", {
              width: event.currentTarget.naturalWidth,
              height: event.currentTarget.naturalHeight,
            });
            console.log("large: ", anime.coverImage.large);
            console.log("extraLarge: ", anime.coverImage.extraLarge);
          }}
          onError={(event) => {
            console.log("Image failed to load:", event.currentTarget.src);
          }}
        />

        <div className="modal-details">
          <h2 id="modal-title">{title}</h2>
          <p>
            {anime.seasonYear ?? "Year unknown"}
            {` ${String.fromCharCode(183)} `}
            {anime.averageScore !== null
              ? `★ ${(anime.averageScore / 10).toFixed(1)}`
              : "No score"}
          </p>
          <div className="anime-genres">
            {anime.genres.join(String.fromCharCode(183))}
          </div>
          <div className="modal-description">
            {anime.description ? (
              <ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}>
                {anime.description}
              </ReactMarkdown>
            ) : (
              <p>No synopsis available.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AnimeModal;
