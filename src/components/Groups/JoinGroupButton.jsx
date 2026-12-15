import { useState } from 'react'
import axios from 'axios'
import useMovies from '../../hooks/Usemovies'

function JoinGroupButton({ group, onJoin }) {
    const [isJoining, setIsJoining] = useState(false)
    const [error, setError] = useState('')

    async function handleJoin() {
        setIsJoining(true)
        setError('')

        try {
            // backend tunnistaa käyttäjän kirjautumisevästeestä
            await axios.post('/api/db/AddGroupMember', {
                groupId: group.groupid
            }, {
                withCredentials: true
            })

            // päivitetään ryhmän tiedot onnistuneen liittymisen jälkeen
            onJoin()
        } catch (err) {
            setError(
                err.response?.status === 409
                    ? 'Kuulut jo tähän ryhmään.'
                    : 'Ryhmään liittyminen epäonnistui. Yritä uudelleen.'
            )
        } finally {
            setIsJoining(false)
        }
    }

    return (
        <div>
            {/* estetään uusi klikkaus pyynnön aikana */}
            <button type="button" onClick={handleJoin} disabled={isJoining}>
                {isJoining ? 'Liitytään...' : 'Liity ryhmään'}
            </button>

            {error && <p role="alert">{error}</p>}
        </div>
    )
}

// suljetussa ryhmässä tarkistetaan ensin onko pyyntö jo lähetetty
export function RequestJoinButton({ groupId, onJoin }) {
    const { movies: data, loading, error, refetch } = useMovies(
        `/api/db/GetGroupRequests/${groupId}`
    )
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)
    const [sendError, setSendError] = useState('')

    async function handleRequest() {
        setSending(true)
        setSendError('')

        try {
            // lähetetään liittymispyyntö
            await axios.post(`/api/db/CreateGroupRequest/${groupId}`)
            setSent(true)
        } catch (err) {
            // jäsenyys on voitu hyväksyä toisessa ikkunassa
            if (err.response?.status === 409) {
                onJoin()
            } else {
                setSendError('Liittymispyynnön lähettäminen epäonnistui.')
            }
        } finally {
            setSending(false)
        }
    }

    if (loading) return <span role="status">Tarkistetaan pyyntöä...</span>
    if (error) return <button type="button" onClick={refetch}>Yritä hakua uudelleen</button>

    // näytetään tieto jo lähetetystä pyynnöstä
    if (sent || data.pending) {
        return <span role="status">Liittymispyyntö lähetetty</span>
    }

    return (
        <div>
            <button type="button" onClick={handleRequest} disabled={sending}>
                {sending ? 'Lähetetään...' : 'Lähetä liittymispyyntö'}
            </button>

            {sendError && <p role="alert">{sendError}</p>}
        </div>
    )
}

export default JoinGroupButton