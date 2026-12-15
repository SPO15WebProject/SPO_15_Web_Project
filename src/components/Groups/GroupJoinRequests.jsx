import { useState } from 'react'
import axios from 'axios'
import useMovies from '../../hooks/Usemovies'

export default function GroupJoinRequests({ groupId, onGroupChange }) {
    // haetaan ryhmän liittymispyynnöt
    const { movies: data, loading, error, refetch } = useMovies(
        `/api/db/GetGroupRequests/${groupId}`
    )
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState('')

    async function handleReview(userId, accept) {
        setSaving(true)
        setMessage('')

        try {
            // hyväksytään tai hylätään pyyntö painikkeen perusteella
            await axios.patch(`/api/db/ReviewGroupRequest/${groupId}`, {
                userId,
                accept
            })

            // päivitetään pyynnöt aina ja jäsenlista hyväksymisen jälkeen
            refetch()
            if (accept) onGroupChange()
        } catch (err) {
            // toinen ylläpitäjä on voinut jo käsitellä pyynnön
            if (err.response?.status === 404) {
                refetch()
                onGroupChange()
            } else {
                setMessage('Pyynnön käsittely epäonnistui. Yritä uudelleen.')
            }
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <p role="status">Haetaan liittymispyyntöjä...</p>
    if (error) return <button type="button" onClick={refetch}>Hae pyynnöt uudelleen</button>

    // piilotetaan osio jos pyyntöjä ei ole
    if (!data.requests?.length) return null

    return (
        <section>
            <h2>Liittymispyynnöt ({data.requests.length})</h2>

            <ul className="group-members">
                {/* muodostetaan jokaisesta pyynnöstä oma listarivi */}
                {data.requests.map(({ userid, nickname }) => (
                    <li key={userid}>
                        <div>
                            <strong>{nickname}</strong>

                            <div className="group-member-actions">
                                <button
                                    type="button"
                                    className="group-promote-member"
                                    disabled={saving}
                                    onClick={() => handleReview(userid, true)}
                                >
                                    Hyväksy
                                </button>

                                <button
                                    type="button"
                                    className="group-remove-member"
                                    disabled={saving}
                                    onClick={() => handleReview(userid, false)}
                                >
                                    Hylkää
                                </button>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>

            {message && <p role="alert">{message}</p>}
        </section>
    )
}