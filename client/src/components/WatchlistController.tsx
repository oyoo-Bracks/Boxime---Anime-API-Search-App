import { SearchForm } from "./SearchForm";
import { useState } from "react";
export function WatchlistController() {

    const [query, setQuery] = useState<string>("");



    return(
        <div className="watchlist-controller">
            <SearchForm
            query={query} />
        </div>
    );
}