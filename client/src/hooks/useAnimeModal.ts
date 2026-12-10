
import { useEffect, useRef, useState } from "react";
import type { AniListAnime } from "../types/anime";

export function useAnimeModal() {
  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(
    null,
  );

  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusedCard = useRef<HTMLElement | null>(null);

  function openAnimeModal(anime: AniListAnime, cardElement: HTMLElement) {
    lastFocusedCard.current = cardElement;
    setSelectedAnime(anime);
  }

  function closeAnimeModal() {
    setSelectedAnime(null);
  }

  // Lock background scrolling while the modal is open.
  useEffect(() => {
    if (!selectedAnime) {
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [selectedAnime]);

  // Restore focus to the previously selected card.
  useEffect(() => {
    if (selectedAnime === null) {
      lastFocusedCard.current?.focus();
    }
  }, [selectedAnime]);

  // Handle Escape and trap keyboard focus inside the modal.
  useEffect(() => {
    if (!selectedAnime) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelectedAnime(null);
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
      } else if (
        !event.shiftKey &&
        document.activeElement === lastElement
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedAnime]);

  return {
    selectedAnime,
    modalRef,
    openAnimeModal,
    closeAnimeModal,
  };
}
