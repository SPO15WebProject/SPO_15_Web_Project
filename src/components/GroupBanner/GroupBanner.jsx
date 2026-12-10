import { useState } from 'react'
import Icon from '../../components/Icon/Icon'

function GroupBanner({ bannerPath, large = false }) {
    const [failedPath, setFailedPath] = useState(null)

    // kortille pienempi kuva ja ryhmäsivulle suurempi
    const imageSize = large ? 'w1280' : 'w780'
    const imageUrl = bannerPath && bannerPath !== failedPath
        ? `https://image.tmdb.org/t/p/${imageSize}${bannerPath}`
        : null

    return (
        <div
            className={`group-card-cover${large ? ' group-cover' : ''}`}
            aria-hidden="true"
        >
            {imageUrl ? (
                <img
                    src={imageUrl}
                    alt=""
                    loading={large ? 'eager' : 'lazy'}
                    onError={() => setFailedPath(bannerPath)}
                />
            ) : (
                <Icon name="film" size={large ? 96 : 72} />
            )}
        </div>
    )
}

export default GroupBanner