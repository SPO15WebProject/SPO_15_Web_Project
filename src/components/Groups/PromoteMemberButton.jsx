import { useState } from 'react'
import axios from 'axios'

function PromoteMemberButton({ group, member, onPromote }) {
    const [isPromoting, setIsPromoting] = useState(false)
    const [error, setError] = useState('')

    async function handlePromote() {
        if (!window.confirm(`Haluatko varmasti antaa käyttäjälle ${member.nickname} ylläpitäjäoikeudet?`)) return

        setIsPromoting(true)
        setError('')

        try {
            // backend tarkistaa ylläpitäjäoikeudet
            await axios.patch('/api/db/PromoteGroupMember', {
                groupId: group.groupid,
                userId: member.userid
            }, {
                withCredentials: true
            })

            // päivitetään ryhmän tiedot oikeuksien antamisen jälkeen
            onPromote()
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? 'Sinulla ei ole oikeutta antaa ylläpitäjäoikeuksia.'
                    : 'Ylläpitäjäoikeuksien antaminen epäonnistui. Yritä uudelleen.'
            )
        } finally {
            setIsPromoting(false)
        }
    }

    return (
        <div>
            <button
                type="button"
                className="group-promote-member"
                onClick={handlePromote}
                disabled={isPromoting}
            >
                {isPromoting ? 'Päivitetään...' : 'Tee ylläpitäjäksi'}
            </button>

            {error && <p role="alert">{error}</p>}
        </div>
    )
}

export default PromoteMemberButton