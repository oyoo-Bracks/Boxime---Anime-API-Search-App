import { useState } from "react";
import { AddNotesForm } from "./AddNotesForm";
import { SearchForm } from "../SearchForm";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useAnimeSearch } from "../../hooks/useAnimeSearch";
import type { AniListAnime } from "../../types/anime";
import "../../styles/addNotesModal.css";
import { AddNotesSearchCard } from "./AddNotesSearchCard";
import { useWatchlistContext } from "../../context/watchlist/useWatchlistContext";
import { X } from "lucide-react";
import { useNotesContext } from "../../context/notes/useNotesContext";

type AddNotesModalProps = {
  onClose: () => void;
  onSubmit: (content: string, animeId: number | null) => Promise<void>;
  onInspectAnime: (anime: AniListAnime, cardElement: HTMLElement) => void;
};

export function AddNotesModal({
  onClose,
  onSubmit,
  onInspectAnime,
}: AddNotesModalProps) {
  const { error } = useNotesContext();
  const [showAnimeSearch, setShowAnimeSearch] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(null);

  const { entries } = useWatchlistContext();

  const animeData = useAnime();
  const searchState = useSearch();

  const animeSearch = useAnimeSearch({
    getAnime: animeData.getAnime,
    search: searchState,
  });

  function handleAnimeSelect(anime: AniListAnime) {
    setSelectedAnime(anime);
    setShowAnimeSearch(false);
    searchState.handleFormClear();
    animeData.clearAnimeResults();
  }

  return (
    <div className="add-note-modal-overlay add-note-create-overlay">
      <div
        className="add-note-modal add-note-create-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-note-title"
      >
        <div className="add-note-modal-header add-note-create-header">
          <h2 id="add-note-title" className="add-note-create-title">
            Add a Note
          </h2>
        </div>

        <button
          className="notes-modal-close add-note-create-close"
          type="button"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={16} strokeWidth={5} />
        </button>

        <div className="add-note-create-form">
          <AddNotesForm
            error={error}
            onSubmit={(content) => onSubmit(content, selectedAnime?.id ?? null)}
          />
        </div>

        <div className="attach-anime-section add-note-attach-section">
          {selectedAnime ? (
            <div className="add-note-attached-anime">
              <span className="add-note-anime-label">Attached:</span>

              <button
                type="button"
                className="note-attached-anime"
                onClick={(event) =>
                  onInspectAnime(selectedAnime, event.currentTarget)
                }
              >
                {selectedAnime.title.english || selectedAnime.title.romaji}
              </button>

              <button
                className="remove-attached-anime-button"
                type="button"
                onClick={() => setSelectedAnime(null)}
              >
                Remove anime
              </button>
            </div>
          ) : (
            <button
              className={`attach-anime-button ${
                showAnimeSearch ? "cancel-search" : ""
              }`}
              type="button"
              onClick={() => {
                searchState.handleFormClear();
                animeData.clearAnimeResults();
                setShowAnimeSearch((previous) => !previous);
              }}
            >
              {showAnimeSearch ? "Cancel anime search" : "Attach an anime"}
            </button>
          )}
        </div>

        {showAnimeSearch && (
          <div className="attach-anime-search add-note-anime-search">
            <SearchForm
              query={searchState.query}
              submittedQuery={searchState.submittedQuery}
              isLoading={animeData.isLoading}
              onFormSubmit={animeSearch.handleSearchSubmit}
              onFormClear={searchState.handleFormClear}
              onQueryChange={searchState.handleQueryChange}
              className="search-form notes-anime-search-form"
            />

            <div className="add-notes-search-message-container">
              {animeData.isLoading && <p>Searching anime...</p>}

              {animeData.error && <p>{animeData.error}</p>}

              {!animeData.isLoading &&
                !animeData.error &&
                searchState.submittedQuery &&
                (animeData.anime.length === 0 ? (
                  <p>No anime found.</p>
                ) : (
                  <p>Search results for: {searchState.submittedQuery}</p>
                ))}
            </div>

            {animeData.anime.length > 0 && (
              <div className="add-notes-search-results">
                {animeData.anime.map((anime) => {
                  const watchlistEntry =
                    entries.find((entry) => entry.anime_id === anime.id) ??
                    null;

                  return (
                    <AddNotesSearchCard
                      key={anime.id}
                      anime={anime}
                      isInWatchlist={watchlistEntry !== null}
                      watchlistEntry={watchlistEntry}
                      onInspect={(cardElement) =>
                        onInspectAnime(anime, cardElement)
                      }
                      onAttach={() => handleAnimeSelect(anime)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
