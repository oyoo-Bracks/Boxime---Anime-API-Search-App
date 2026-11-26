
import { useState } from "react";
import { AddNotesForm } from "./AddNotesForm";
import { SearchForm } from "../SearchForm";
import { useAnime } from "../../hooks/useAnime";
import { useSearch } from "../../hooks/useSearch";
import { useAnimeSearch } from "../../hooks/useAnimeSearch";
import type { AniListAnime } from "../../types/anime";
import "../../styles/addNotesModal.css";


type AddNotesModalProps = {
  onClose: () => void;
  onSubmit: (
    content: string,
    animeId: number | null,
  ) => Promise<void>;
};

export function AddNotesModal({
  onClose,
  onSubmit,
}: AddNotesModalProps) {
  const [showAnimeSearch, setShowAnimeSearch] = useState(false);
  const [selectedAnime, setSelectedAnime] = useState<AniListAnime | null>(
    null,
  );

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
  }

  return (
    <div className="add-note-modal-overlay">
      <div
        className="add-note-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-note-title"
      >
        <div className="add-note-modal-header">
          <h2 id="add-note-title">Add a Note</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
          >
            X
          </button>
        </div>

        <AddNotesForm
          onSubmit={(content) =>
            onSubmit(content, selectedAnime?.id ?? null)
          }
        />

        <div className="attach-anime-section">
          {selectedAnime ? (
            <div>
              <span>
                Attached:{" "}
                {selectedAnime.title.english ??
                  selectedAnime.title.romaji}
              </span>

              <button
                type="button"
                onClick={() => setSelectedAnime(null)}
              >
                Remove anime
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() =>
                setShowAnimeSearch((previous) => !previous)
              }
            >
              {showAnimeSearch
                ? "Cancel anime search"
                : "Attach an anime"}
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

            {animeData.isLoading && <p>Searching anime...</p>}

            {animeData.error && <p>{animeData.error}</p>}

            {!animeData.isLoading &&
              !animeData.error &&
              searchState.submittedQuery &&
              animeData.anime.length === 0 && (
                <p>No anime found.</p>
              )}

            <ul>
              {animeData.anime.map((anime) => (
                <li key={anime.id}>
                  <button
                    type="button"
                    onClick={() => handleAnimeSelect(anime)}
                  >
                    {anime.title.english ?? anime.title.romaji}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
