import { useState } from 'react'
import { Link } from 'react-router-dom'
import GroupListPoster from './GroupListPoster'
import { useAuth } from '../../context/AuthContext'
import useMovies from '../../hooks/Usemovies'

function GroupLists({ groupId, isMember, isAdmin }) {
    const { user } = useAuth()

    //  movies-arvo listsiksi
    const { movies: lists, loading, error, refetch } = useMovies(
        `/api/db/GetListsByGroup/${groupId}`
    )

    const [listName, setListName] = useState('')
    const [listDescription, setListDescription] = useState('')
    const [actionError, setActionError] = useState('')

    // Luodaan ryhmän oma lista (vain jäsenille)
    const handleCreateList = async (event) => {
        event.preventDefault()
        if (!listName.trim()) return

        try {
            setActionError('')
            const response = await fetch('/api/db/CreateList', {
                method: 'POST',
                credentials: 'include',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ listName, listDescription, groupId })
            })

            if (!response.ok) {
                const data = await response.json().catch(() => ({}))
                throw new Error(data.error || 'Listan luonti epäonnistui')
            }

            setListName('')
            setListDescription('')
            refetch()
        } catch (err) {
            console.error('Ryhmän listan luonti epäonnistui:', err)
            setActionError(err.message || 'Listan luonti epäonnistui')
        }
    }

    // Poisto: listan luoja tai ryhmän ylläpitäjä
    const handleDelete = async (listId) => {
        if (!window.confirm('Haluatko varmasti poistaa listan?')) return

        try {
            setActionError('')
            const response = await fetch(`/api/db/DeleteList/${listId}`, {
                method: 'DELETE',
                credentials: 'include'
            })

            if (!response.ok) {
                const data = await response.json().catch(() => ({}))
                throw new Error(data.error || 'Listan poistaminen epäonnistui')
            }

            refetch()
        } catch (err) {
            console.error('Ryhmän listan poistaminen epäonnistui:', err)
            setActionError(err.message || 'Listan poistaminen epäonnistui')
        }
    }

    return (
        <>
            <h2>Yhteiset elokuvalistat</h2>
            <p className="group-list-status" role="status">
                {loading ? 'Ladataan elokuvalistoja...' : ''}
            </p>

            {error && (
                <p role="alert">
                    Ryhmän elokuvalistojen hakeminen epäonnistui.
                </p>
            )}

            {actionError && <p role="alert">{actionError}</p>}

            {/* tyhjä lista = ryhmällä ei ole vielä listoja */}
            {lists.length === 0 ? (
                !loading && !error && (
                    <p className="group-empty">
                        Ryhmällä ei ole vielä yhteisiä elokuvalistoja.
                    </p>
                )
            ) : (
                <ul className="group-movie-lists">
                    {lists.map((list) => {
                        // ryhmän oma lista vs. ryhmään jaettu henkilökohtainen lista
                        const isGroupList = list.groupid != null
                        const canDelete = isGroupList && (
                            isAdmin || String(list.userid) === String(user?.userid)
                        )

                        return (
                            <li key={list.listid} className="group-panel group-movie-list">
                                <GroupListPoster movieId={list.covermovieid} />

                                <div>
                                    <h3>
                                        <Link to={`/lists/${list.listid}`}>{list.listname}</Link>
                                    </h3>

                                    {/* kuvaus näytetään vain jos sellainen löytyy */}
                                    {list.listdescription && (
                                        <p>{list.listdescription}</p>
                                    )}

                                    {/* elokuvien määrä ja listan luojan/jakajan nimimerkki */}
                                    <p className="group-list-meta">
                                        {list.moviecount}{' '}
                                        {list.moviecount === 1 ? 'elokuva' : 'elokuvaa'}

                                        {list.nickname && (
                                            <> · {isGroupList ? 'Luonut' : 'Jakanut'} {list.nickname}</>
                                        )}
                                    </p>
                                </div>

                                {canDelete && (
                                    <button
                                        type="button"
                                        className="group-action"
                                        onClick={() => handleDelete(list.listid)}
                                    >
                                        Poista
                                    </button>
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}

            {/* vain jäsenet voivat luoda ryhmälle listoja */}
            {isMember && (
                <form className="group-panel group-list-form" onSubmit={handleCreateList}>
                    <h3>Luo uusi ryhmän lista</h3>

                    <input
                        type="text"
                        placeholder="Listan nimi"
                        maxLength={50}
                        value={listName}
                        onChange={(e) => setListName(e.target.value)}
                    />

                    <textarea
                        placeholder="Kuvaus (valinnainen)"
                        value={listDescription}
                        onChange={(e) => setListDescription(e.target.value)}
                    />

                    <button type="submit" className="group-action">
                        Luo lista
                    </button>
                </form>
            )}
        </>
    )
}

export default GroupLists
