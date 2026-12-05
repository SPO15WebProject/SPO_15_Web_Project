import { useState } from 'react'
import axios from 'axios'

function RemoveMemberButton({ group, member, onRemove }) {
    const [isRemoving, setIsRemoving] = useState(false)
    const [error, setError] = useState('')

    async function handleRemove() {
        if (!window.confirm(`Haluatko varmasti poistaa käyttäjän ${member.nickname} ryhmästä?`)) return

        setIsRemoving(true)
        setError('')

        try {
            // backend tarkistaa ylläpitäjäoikeudet
            await axios.delete('/api/db/RemoveGroupMember', {
                data: {
                    groupId: group.groupid,
                    userId: member.userid
                },
                withCredentials: true
            })

            // päivitetään ryhmän tiedot poistamisen jälkeen
            onRemove()
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? 'Sinulla ei ole oikeutta poistaa jäseniä.'
                    : 'Jäsenen poistaminen epäonnistui. Yritä uudelleen.'
            )
        } finally {
            setIsRemoving(false)
        }
    }

    return (
        <div>
            <button
                type="button"
                className="group-remove-member"
                onClick={handleRemove}
                disabled={isRemoving}
            >
                {isRemoving ? 'Poistetaan...' : 'Poista jäsen'}
            </button>

            {error && <p role="alert">{error}</p>}
        </div>
    )
}

export default RemoveMemberButton