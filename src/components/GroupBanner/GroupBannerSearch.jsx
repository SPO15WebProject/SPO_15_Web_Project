import { useEffect, useState } from 'react'
import useMovies from '../../hooks/Usemovies'
import SearchSuggestions from '../SearchBar/SearchSuggestions'
import '../SearchBar/SearchBar.css'

// haetaan lähetetyn hakusanan tulokset olemassa olevalla hookilla
function BannerResults({ query, onSelect, disabled }) {
    const { movies: data, loading, error } = useMovies(
        `/api/movies/search?query=${encodeURIComponent(query)}`
    )

    if (loading) return <p role="status">Haetaan elokuvia...</p>
    if (error) return <p role="alert">Elokuvahaku epäonnistui. Yritä uudelleen.</p>

    // näytetään enintään viisi elokuvaa, joilla on banneriksi sopiva taustakuva
    const suggestions = (data?.results ?? [])
        .filter((movie) => movie.backdrop_path)
        .slice(0, 5)

    if (!suggestions.length) {
        return <p>Hakutuloksista ei löytynyt kansikuvallisia elokuvia.</p>
    }

    // estetään uudet valinnat tallennuksen aikana
    return (
        <fieldset
            className="group-banner-results"
            disabled={disabled}
            aria-label="Hakutulokset"
        >
            <SearchSuggestions suggestions={suggestions} onSelect={onSelect} />
        </fieldset>
    )
}

function GroupBannerSearch({ onSelect, disabled = false }) {
    const [searchText, setSearchText] = useState('')
    const [search, setSearch] = useState(null)

        // haetaan ehdotuksia 
    useEffect(() => {
        const query = searchText.trim()
        if (query.length < 2 || disabled) return

        const timer = setTimeout(() => {
            setSearch((previous) => {
                // ei haeta uudelleen jos haku on jo käynnissä
                if (previous?.query === query) return previous

                return {
                    query,
                    attempt: (previous?.attempt ?? 0) + 1
                }
            })
        }, 300)

        return () => clearTimeout(timer)
    }, [searchText, disabled])

    function handleSearch(event) {
        event.preventDefault()
        const query = searchText.trim()
        if (!query || disabled) return

        // mahdollistaa saman haun uudelleen
        setSearch((previous) => ({
            query,
            attempt: (previous?.attempt ?? 0) + 1
        }))
    }

    return (
        <>
            <form onSubmit={handleSearch}>
                <label htmlFor="group-banner-search">Hae elokuvaa</label>

                <div className="group-banner-search-row">
                    <input
                        id="group-banner-search"
                        type="search"
                        autoComplete="off"
                        value={searchText}
                        onChange={(event) => setSearchText(event.target.value)}
                        disabled={disabled}
                        required
                    />

                    <button type="submit" disabled={disabled || !searchText.trim()}>
                        Hae
                    </button>
                </div>
            </form>

            {/* uusi haku korvaa vanhan ja hook peruu keskeneräisen pyynnön */}
            {search && search.query === searchText.trim() && (
                <BannerResults
                    key={search.attempt}
                    query={search.query}
                    onSelect={onSelect}
                    disabled={disabled}
                />
            )}
        </>
    )
}

export default GroupBannerSearch