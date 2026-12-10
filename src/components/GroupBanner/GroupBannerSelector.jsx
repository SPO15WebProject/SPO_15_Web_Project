import { useState } from 'react'
import axios from 'axios'
import GroupBannerSearch from './GroupBannerSearch'
import './GroupBannerSelector.css'

function GroupBannerSelector({ groupId, onSaved }) {
    const [isSaving, setIsSaving] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')

    async function handleSelect(movie) {
        if (isSaving) return

        setIsSaving(true)
        setError('')
        setMessage('')

        try {
            // lähetetään vain elokuvan tunnus ja backend tarkistaa oikeudet sekä kuvan
            await axios.patch(`/api/db/UpdateGroupBanner/${groupId}`, {
                movieId: movie.id
            }, {
                withCredentials: true
            })

            // päivitetään ryhmäsivun tiedot tallennuksen jälkeen
            onSaved()
            setMessage('Kansikuva päivitetty.')
        } catch (err) {
            setError(
                err.response?.status === 403
                    ? 'Sinulla ei ole oikeutta vaihtaa kansikuvaa.'
                    : 'Kansikuvan tallentaminen epäonnistui. Yritä uudelleen.'
            )
        } finally {
            setIsSaving(false)
        }
    }

    return (
        // details avaa ja sulkee valikon 
        <details className="group-banner-picker">
            <summary className="group-action">Vaihda kansikuva</summary>

            <div className="group-banner-panel">
                <GroupBannerSearch onSelect={handleSelect} disabled={isSaving} />

                {/* kerrotaan tallennuksen tila ja mahdolliset virheet */}
                {isSaving && <p role="status">Tallennetaan kansikuvaa...</p>}
                {message && <p role="status">{message}</p>}
                {error && <p role="alert">{error}</p>}
            </div>
        </details>
    )
}

export default GroupBannerSelector