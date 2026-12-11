import { useState } from 'react'

function CopyListLinkButton({ listId }) {
    const [message, setMessage] = useState('')

    async function handleCopy() {
        setMessage('')

        const link = new URL('/lists/' + listId, window.location.origin).href
        
        try {
            // kopioidaan listan osoite
            await navigator.clipboard.writeText(link)
            setMessage('Linkki kopioitu.')  
        } catch {
            setMessage(
                'Kopiointi ei onnistunut. Kopioi linkki selaimen osoiteriviltä.'
            )
        }
    }

    return (
        <div>
            <button type="button" className="copy-link-btn" onClick={handleCopy}>
                Kopioi linkki
            </button>
            {message && <p role="status">{message}</p>}
        </div>
    )
}

export default CopyListLinkButton