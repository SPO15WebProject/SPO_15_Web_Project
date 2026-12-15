import { Link, useNavigate } from 'react-router-dom'
import { useLayoutEffect } from 'react'
import { useBrowseScroll } from '../../hooks/useMovieBrowse'
import GroupCard from '../../components/Groups/GroupCard'
import useMovies from '../../hooks/Usemovies'
import '../../components/Groups/Groups.css'

function MyGroupsPage() {
    const navigate = useNavigate()

    // haetaan ryhmät ja nimetään movies-arvo groups-muuttujaksi
    const { movies: groups, loading, error } = useMovies(
        '/api/db/GetMyGroups'
    )

    // avataan näkymä alusta jo latauksen aikana
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }, [])

    useBrowseScroll(!loading && !error)
    return (
        <section className="group-page group-directory">
            <button
                type="button"
                className="movie-back-button"
                onClick={() => navigate(-1)}
            >
                ← Takaisin
            </button>

            <header className="group-page-header">
                <h1>Omat ryhmät</h1>

                <div className="group-page-actions">
                    <Link to="/groups" className="group-action">
                        Selaa ryhmiä
                    </Link>

                    <Link to="/groups/new" className="group-action">
                        Luo ryhmä
                    </Link>
                </div>
            </header>

            {loading ? (
                <p role="status">Ladataan ryhmiä...</p>
            ) : error ? (
                <p role="alert">
                    Omien ryhmien hakeminen epäonnistui.{' '}
                    <Link to="/login">Kirjaudu sisään</Link>
                </p>
            ) : groups.length === 0 ? (
                <p>Et kuulu vielä ryhmään.</p>
            ) : (
                <ul className="group-list">
                    {/* välitetään jokaisen ryhmän tiedot omalle kortille */}
                    {groups.map((group) => (
                        <li key={group.groupid}>
                            <GroupCard group={group} />
                        </li>
                    ))}
                </ul>
            )}
        </section>
    )
}

export default MyGroupsPage