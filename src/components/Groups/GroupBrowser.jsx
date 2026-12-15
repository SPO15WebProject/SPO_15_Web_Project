import { useLayoutEffect, useState } from 'react'
import { useBrowseScroll } from '../../hooks/useMovieBrowse'
import { Link } from 'react-router-dom'
import useMovies from '../../hooks/Usemovies'
import GroupCard from './GroupCard'

function GroupBrowser() {
    const [search, setSearch] = useState('')

    // haetaan hookilla kaikki ryhmät
    const { movies: groups, loading, error } = useMovies('/api/db/GetAllGroups')

        // avataan näkymä alusta jo latauksen aikana
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }, [])

    useBrowseScroll(!loading && !error)
    // suodatetaan haetut ryhmät nimellä, kirjainten koolla ei väliä
    const filteredGroups = groups.filter((group) =>
        group.groupname.toLowerCase().includes(search.trim().toLowerCase())
    )

    return (
        <section className="group-page group-directory">
            <header className="group-page-header">
                <h1>Selaa ryhmiä</h1>
                <Link to="/groups/new" className="group-action">
                    Luo ryhmä
                </Link>
            </header>

            <div className="group-search">
                <label htmlFor="group-search">Ryhmän nimi</label>
                <input
                    id="group-search"
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Hae ryhmää..."
                />
            </div>

            {loading ? (
                <p role="status">Ladataan ryhmiä...</p>
            ) : error ? (
                <p role="alert">Ryhmien hakeminen epäonnistui.</p>
            ) : filteredGroups.length === 0 ? (
                <p>
                    {groups.length === 0
                        ? 'Ryhmiä ei ole'
                        : 'Hakua vastaavia ryhmiä ei löytynyt.'}
                </p>
            ) : (
                <ul className="group-list">
                    {/* käytetään samaa korttia kuin omien ryhmien sivulla */}
                    {filteredGroups.map((group) => (
                        <li key={group.groupid}>
                            <GroupCard group={group} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

export default GroupBrowser