import { useState } from 'react'
import Icon from '../Icon/Icon'
import useMovies from '../../hooks/Usemovies'

// haetaan valitun elokuvan tiedot tmdbstä
function MoviePoster({ movieId }) {
    const { movies: movie } = useMovies(`/api/movies/${movieId}`)
    const [failed, setFailed] = useState(false)

    const posterUrl = !failed && movie?.poster_path
        ? `https://image.tmdb.org/t/p/w154${movie.poster_path}`
        : null

    // kuvake näytetään myös jos juliste puuttuu tai kuvan lataus epäonnistuu
    return posterUrl ? (
        <img
            src={posterUrl}
            alt=""
            width="70"
            height="105"
            loading="lazy"
            onError={() => setFailed(true)}
        />
    ) : (
        <Icon name="film" size={30} />
    )
}

function GroupListPoster({ movieId }) {
    return (
        <div className="group-list-poster" aria-hidden="true">
            {/* tyhjälle listalle ei tehdä elokuvahakua */}
            {movieId ? (
                <MoviePoster key={movieId} movieId={movieId} />
            ) : (
                <Icon name="film" size={30} />
            )}
        </div>
    )
}

export default GroupListPoster