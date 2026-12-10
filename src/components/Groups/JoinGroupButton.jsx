import { useState } from 'react'
import axios from 'axios'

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

export default JoinGroupButton