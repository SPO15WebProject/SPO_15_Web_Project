import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useMovies from '../../hooks/Usemovies'
import './GroupReviews.css'

function formatDate(value) {
    return new Date(value).toLocaleDateString('fi-FI', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric'
    })
}

function GroupReviews({ groupId }) {
    const { movies: reviews, loading, error } = useMovies(
        `/api/db/GetReviewsByGroup/${groupId}`
    )

    const [movies, setMovies] = useState({})

    // Haetaan arvosteltujen elokuvien tiedot
    useEffect(() => {
        const controller = new AbortController()

        const fetchMovies = async () => {
            const movieMap = {}
            const movieIds = [...new Set(
                reviews.map((review) => review.movieid)
            )]

            await Promise.all(
                movieIds.map(async (movieId) => {
                    try {
                        const response = await fetch(`/api/movies/${movieId}`, {
                            signal: controller.signal
                        })

                        if (!response.ok) {
                            throw new Error('Elokuvan hakeminen epäonnistui')
                        }

                        const movie = await response.json()
                        movieMap[movieId] = movie

                    } catch (error) {
                        if (!controller.signal.aborted) {
                            console.error('Elokuvan hakeminen epäonnistui:', error)
                        }
                    }
                })
            )

            if (!controller.signal.aborted) {
                setMovies(movieMap)
            }
        }

        fetchMovies()

        return () => controller.abort()

    }, [reviews])

    if (error) {
        return <p role="alert">Ryhmän arvostelujen hakeminen epäonnistui.</p>
    }

    if (loading) {
        return <p role="status">Ladataan arvosteluja...</p>
    }

    return (
        <>
            <h2>Ryhmän arvostelut</h2>

            {reviews.length === 0 ? (
                <p className="group-empty">
                    Ryhmän jäsenet eivät ole vielä kirjoittaneet arvosteluja.
                </p>
            ) : (
                <ul className="group-reviews">
                    {reviews.map((review) => {
                        const movieId = review.movieid
                        const movie = movies[movieId]

                        return (
                            <li key={review.id} className="group-panel group-review">

                                {movie?.poster_path && (
                                    <Link
                                        to={`/movies/${movieId}`}
                                        className="group-review-poster-link"
                                    >
                                        <img
                                            src={`https://image.tmdb.org/t/p/w154${movie.poster_path}`}
                                            alt={movie.title}
                                            className="group-review-poster"
                                            loading="lazy"
                                        />
                                    </Link>
                                )}

                                <div className="group-review-info">
                                    <div className="group-review-header">
                                        <Link to={`/movies/${movieId}`}>
                                            {movie?.title || `Elokuva #${movieId}`}
                                        </Link>

                                        <strong className="group-review-rating">
                                            {review.stars}/10
                                        </strong>
                                    </div>

                                    <div className="group-review-meta">
                                        <Link to={`/users/${review.userid}`}>
                                            {review.nickname ?? 'Tuntematon'}
                                        </Link>

                                        <time dateTime={review.createdat}>
                                            {formatDate(review.createdat)}
                                        </time>
                                    </div>

                                    {review.text && (
                                        <p className="group-review-text">
                                            {review.text}
                                        </p>
                                    )}
                                </div>
                            </li>
                        )
                    })}
                </ul>
            )}
        </>
    )
}

export default GroupReviews