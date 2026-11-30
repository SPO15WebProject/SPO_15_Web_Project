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
                    {reviews.map((review) => (
                        <li key={review.id} className="group-panel group-review">
                            <div className="group-review-meta">
                                <strong>{review.nickname ?? 'Tuntematon'}</strong>
                                <span>Elokuva #{review.movieid}</span>
                                <span>{review.stars}/10</span>
                                <time dateTime={review.createdat}>
                                    {formatDate(review.createdat)}
                                </time>
                            </div>

                            {review.text && (
                                <p className="group-review-text">{review.text}</p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </>
    )
}

export default GroupReviews