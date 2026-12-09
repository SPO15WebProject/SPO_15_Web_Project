import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../../components/Icon/Icon";
import "./UserProfilePage.css";

function UserProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const { userId } = useParams();
    const navigate = useNavigate();

    const [profileUser, setProfileUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [reviews, setReviews] = useState([]);
    const [groups, setGroups] = useState([]);
    const [lists, setLists] = useState([]);
    const [movies, setMovies] = useState({});

    //Hakee käyttäjän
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
                    throw new Error("Käyttäjän hakeminen epäonnistui");
                }

                const data = await response.json();
                setProfileUser(data);

            } catch (error) {
                console.error("Virhe käyttäjän hakemisessa:", error);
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
                    throw new Error("Arvostelujen hakeminen epäonnistui");
                }

                const data = await response.json();

                setReviews(data);

            } catch (error) {
                console.error("Virhe arvostelujen hakemisessa:", error);
            }
        };

        //Käyttäjän ryhmät
        const fetchGroups = async () => {
            try {
                const response = await fetch(
                    `/api/db/GetGroupsByUser/${userId}`,
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Ryhmien hakeminen epäonnistui");
                }

                const data = await response.json();

                setGroups(data);
            } catch (error) {
                console.error("Virhe ryhmien hakemisessa:", error);
            }
        };

        //Käyttäjän listat
        const fetchLists = async () => {

            try {

                const response = await fetch(
                    `/api/db/GetListsByUser/${userId}`,
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Listojen hakeminen epäonnistui");
                }

                const data = await response.json();

                setLists(data);

            } catch (error) {

                console.error("Virhe listojen hakemisessa:", error);

            }

        };


        fetchUser();
        fetchReviews();
        fetchGroups();
        fetchLists();


    }, [userId]);

    //Elokuvien hakeminen
    useEffect(() => {
        const controller = new AbortController();

        const fetchMovies = async () => {
            const movieMap = {};
            const movieIds = [...new Set(
                reviews.map((review) => review.movieId ?? review.movieid)
            )];

            await Promise.all(
                movieIds.map(async (movieId) => {
                    try {
                        const response = await fetch(`/api/movies/${movieId}`, {
                            signal: controller.signal,
                        });

                        if (!response.ok) {
                            throw new Error("Elokuvan hakeminen epäonnistui");
                        }

                        const movie = await response.json();
                        movieMap[movieId] = movie;

                    } catch (error) {
                        if (!controller.signal.aborted) {
                            console.error("Elokuvan hakeminen epäonnistui:", error);
                        }
                    }
                })
            );

            if (!controller.signal.aborted) {
                setMovies(movieMap);
            }
        };

        fetchMovies();

        return () => controller.abort();

    }, [reviews]);

    if (authLoading || loading) {
        return <p>Ladataan...</p>;
    }

    if (!user) {
        return <p>Kirjaudu sisään nähdäksesi profiilin.</p>;
    }

    if (!profileUser) {
        return <p>Käyttäjää ei löytynyt</p>;
    }

    return (
        <div className="user-profile-page">

            <button
                type="button"
                className="movie-back-button"
                onClick={() => navigate(-1)}
            >
                ← Takaisin
            </button>

            <h2>Käyttäjän profiili</h2>

            <div className="profile-header">
                <div className="profile-avatar">
                    <Icon name="user" size={38} />
                </div>

                <div className="profile-info">
                    <h3>{profileUser.nickname}</h3>
                    <p>Projektorin jäsen</p>
                </div>
            </div>

            <div className="profile-content">

                <div className="profile-reviews">

                    <h3>
                        <Icon name="film" />
                        Arvostelut
                    </h3>

                    {reviews.length === 0 ? (
                        <p>Ei arvosteluja.</p>
                    ) : (
                        reviews.map((review) => {
                            const movieId = review.movieId ?? review.movieid;
                            const movie = movies[movieId];

                            return (
                                <div
                                    key={review.id}
                                    className="profile-review-card"
                                >
                                    {movie?.poster_path && (
                                        <Link
                                            to={`/movies/${movieId}`}
                                            className="profile-poster-link"
                                        >
                                            <img
                                                src={`https://image.tmdb.org/t/p/w154${movie.poster_path}`}
                                                alt={movie.title}
                                                className="profile-review-poster"
                                                loading="lazy"
                                            />
                                        </Link>
                                    )}

                                    <div className="profile-review-info">
                                        <div className="profile-review-header">
                                            <Link to={`/movies/${movieId}`}>
                                                {movie?.title || `Elokuva #${movieId}`}
                                            </Link>

                                            <strong className="profile-rating">
                                                {review.stars}/10
                                            </strong>
                                        </div>

                                        {review.text && <p>{review.text}</p>}
                                    </div>
                                </div>
                            );
                        })
                    )}

                </div>

                <div>

                    <div className="profile-groups">

                        <h3>
                            <Icon name="group" />
                            Ryhmät
                        </h3>

                        {groups.length === 0 ? (
                            <p>Ei ryhmiä.</p>
                        ) : (
                            groups.map((group) => (
                                <div
                                    key={group.groupid}
                                    className="profile-group-card"
                                >
                                    <Icon name="group" />
                                    {group.groupname}
                                </div>
                            ))
                        )}

                    </div>

                    <div className="profile-lists">

                        <h3>
                            <Icon name="film" />
                            Elokuvalistat
                        </h3>

                        {lists.length === 0 ? (
                            <p>Ei listoja.</p>
                        ) : (
                            lists.map((list) => (
                                <Link
                                    key={list.listid}
                                    to={`/lists/${list.listid}`}
                                    className="profile-list-card"
                                >
                                    <Icon name="film" />
                                    {list.listname}
                                </Link>
                            ))
                        )}

                    </div>

                </div>

            </div>

        </div>
    );
}

export default UserProfilePage;