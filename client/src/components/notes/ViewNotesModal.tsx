import { useState } from "react";
import type { NoteWithAnime } from "../../hooks/useNotes";
import { AddNotesForm } from "./AddNotesForm";
import { X } from "lucide-react";
import "../../styles/addNotesModal.css";
import type { AniListAnime } from "../../types/anime";
import { SearchForm } from "../SearchForm";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useAnimeSearch } from "../../hooks/useAnimeSearch";
import { AddNotesSearchCard } from "./AddNotesSearchCard";
import { useWatchlistContext } from "../../context/watchlist/useWatchlistContext";
import { useNotesContext } from "../../context/notes/useNotesContext";
import { dateDisplayFormat } from "../../utils/dateDisplayFormat";

type ViewNoteModalProps = {
  note: NoteWithAnime;
  onClose: () => void;
  onUpdate: (content: string, animeId: number | null) => Promise<void>;
  onDelete: () => Promise<void>;
  modalRef: React.RefObject<HTMLDivElement | null>;
  onInspectAnime: (anime: AniListAnime, cardElement: HTMLElement) => void;
};

export function ViewNoteModal({
  note,
  onClose,
  onUpdate,
  onDelete,
  modalRef,
  onInspectAnime,
}: ViewNoteModalProps) {
  const [mode, setMode] = useState<"view" | "edit">("view");

  const { error, isLoading, isMutating, setError } = useNotesContext();

  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(
    note.anime,
  );

  const [showAnimeSearch, setShowAnimeSearch] = useState(false);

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
    <div className="add-note-modal-overlay view-note-modal-overlay">
      <div
        className={`add-note-modal view-note-modal ${mode}-note-mode`}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="view-note-title"
      >
        <div className="add-note-modal-header view-note-modal-header">
          <h2 id="view-note-title" className="view-note-modal-title">
            {mode === "view" ? "View Note" : "Edit Note"}
          </h2>
        </div>

        <button
          className="notes-modal-close view-note-modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close modal"
        >
          <X size={16} strokeWidth={5} />
        </button>

        {mode === "view" ? (
          <div className="view-note-content">
            <div className="view-note-text-container">
              <p className="view-note-text">{note.content}</p>
            </div>

            {note.anime && (
              <div className="view-note-anime">
                <button
                  type="button"
                  className="note-attached-anime"
                  onClick={(event) =>
                    onInspectAnime(note.anime!, event.currentTarget)
                  }
                >
                  {note.anime.title.english || note.anime.title.romaji}
                </button>
              </div>
            )}

            <div className="view-note-date">
              <span>Last updated:</span>
              <time dateTime={note.updated_at}>
                {dateDisplayFormat(
                  new Date(note.updated_at).toLocaleDateString(),
                )}
              </time>
            </div>

            <div className="view-note-error-container">
              {error && <p className="error-message">{error}</p>}
            </div>

            <div className="view-note-actions">
              <button
                className="view-note-edit-button"
                type="button"
                onClick={() => {setError(null); setMode("edit");}}
              >
                Edit
              </button>

              <button
                className="view-note-delete-button"
                type="button"
                onClick={onDelete}
                disabled={isMutating || isLoading}
              >
                {isMutating ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        ) : (
          <div className="edit-note-content">
            <AddNotesForm
              error={error}
              key={note.id}
              initialContent={note.content}
              submitLabel="Update Note"
              onSubmit={(content) =>
                onUpdate(content, selectedAnime?.id ?? null)
              }
            />

            <div className="attach-anime-section">
              {selectedAnime ? (
                <div className="edit-note-attached-anime">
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
                    Remove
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
              <div className="attach-anime-search">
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

            <button
              className="edit-note-cancel-button"
              type="button"
              onClick={() => {
                setMode("view");
                setError(null);
                setShowAnimeSearch(false);
                setSelectedAnime(note.anime);
                searchState.handleFormClear();
                animeData.clearAnimeResults();
              }}
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
