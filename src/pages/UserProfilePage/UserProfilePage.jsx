import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./UserProfilePage.css";

function UserProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const { userId } = useParams();

    const [profileUser, setProfileUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);


    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await fetch(
                    `/api/db/GetUserById/${userId}`,
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch user");
                }

                const data = await response.json();
                setProfileUser(data);

            } catch (error) {
                console.error("Error fetching user:", error);
            } finally {
                setLoading(false);
            }
        };

        //Käyttäjän arvostelut
        const fetchReviews = async () => {
            try {
                const response = await fetch(
                    `/api/db/GetReviewsByUser/${userId}`,
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch reviews");
                }

                const data = await response.json();

                setReviews(data);

            } catch (error) {
                console.error("Error fetching reviews:", error);
            }
        };


        fetchUser();
        fetchReviews();


    }, [userId]);

    if (authLoading || loading) {
        return <p>Ladataan...</p>;
    }

    if (!user) {
        return <p>Kirjaudu sisään nähdäksesi profiilin.</p>
    }

    if (!profileUser) {
        return <p>Käyttäjää ei löytynyt</p>;
    }

    return (
        <div className="profile-page">
            <h3 className="profile-username">
                 {profileUser.nickname}
            </h3>

            <div className="profile-reviews">
                <h3>Käyttäjän arvostelut</h3>

                {reviews.length === 0 ? (
                    <p>Ei arvosteluja.</p>
                ) : (
                    reviews.map((review) => (
                        <div key={review.id} className="review-card">
                            <Link to={`/movies/${review.movieId ?? review.movieid}`}>
                                Elokuva #{review.movieId ?? review.movieid}
                            </Link>

                            <p>
                                <strong>{review.stars}/10</strong>
                            </p>

                            {review.text && <p>{review.text}</p>}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export default UserProfilePage;