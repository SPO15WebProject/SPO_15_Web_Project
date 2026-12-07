import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import CopyListLinkButton from "./CopyListButton";
import "./ListDetailsPage.css";

const ListDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [list, setList] = useState(null);
    const [movieDetails, setMovieDetails] = useState([]);
    const [error, setError] = useState("");


    //Haetaan url:ssa olevan listan tiedot tietokannasta.
    useEffect(() => {
        const fetchList = async () => {
            try {
                setError("");
                const response = await fetch(
                    `/api/db/GetListById/${id}`,
                    {
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    throw new Error("Listan haku epäonnistui");
                }

                const data = await response.json();
                setList(data);
            } catch (error) {
                console.error("Listan haku epäonnistui", error);
                setError(error.message || "Listan haku epäonnistui");
            }
        };

        fetchList();
    }, [id]);

    //Elokuvan poistaminen listalta
    const handleRemoveMovie = async (movieId) => {
        const confirmed = window.confirm(
            "Haluatko varmasti poistaa elokuvan listalta?"
        );

        if (!confirmed) return;

        try {
            setError("");
            const response = await fetch(
                `/api/db/RemoveMovieFromList/${list.listid}/${movieId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Elokuvan poistaminen epäonnistui");
            }

            setMovieDetails((prev) =>
                prev.filter((movie) => movie.id !== movieId)
            );
        } catch (error) {
            console.error("Elokuvan poistaminen epäonnistui:", error);
            setError(error.message || "Elokuvan poistaminen epäonnistui");
        }
    };

    //Haetaan tarkemmat elokuvan tiedot TMDB APIn kautta.
    useEffect(() => {
        const fetchMovieDetails = async () => {
            if (!list?.movies.length) return;

            try {
                setError("");
                // Haetaan kaikkien listalla olevien elokuvien tiedot samanaikaisesti.
                const responses = await Promise.all(
                    list.movies.map((movieId) => fetch(`/api/movies/${movieId}`))
                );

                for (const response of responses) {
                    if (!response.ok) {
                        throw new Error("Elokuvien haku epäonnistui");
                    }
                }

                const moviesData = await Promise.all(
                    responses.map((response) => response.json())
                );

                setMovieDetails(moviesData);
            } catch (error) {
                console.error("Elokuvien haku epäonnistui: ", error);
                setError(error.message || "Elokuvien haku epäonnistui");
            }
        };

            fetchMovieDetails();
        }, [list]);

    if (!list) {
        return <div>{error || "Ladataan.."}</div>;
    }



    return (
        <div className="list-details-container">
            <button
                type="button"
                className="movie-back-button"
                onClick={() => navigate(-1)}
            >
                ← Takaisin
            </button>

            <h2>{list.listname}</h2>

            {/* ryhmän lista: linkki takaisin ryhmään */}
            {list.groupid != null && (
                <p>
                    <Link to={`/groups/${list.groupid}`}>Ryhmän lista</Link>
                    {list.nickname && <> · Luonut {list.nickname}</>}
                </p>
            )}

            <p>{list.listdescription}</p>
            <CopyListLinkButton key={list.listid} listId={list.listid} />

            {error && <p>{error}</p>}

            {/*Näytetään listan elokuvat julisteella, nimellä ja julkaisuvuodella.*/}

            <div className="movie-list">
                {movieDetails.length === 0 ? (
                    <p>Ei elokuvia vielä.</p>
                ) : (
                    movieDetails.map((movie) => (
                        <div
                            key={movie.id}
                            className="movie-list-item"
                            onClick={() => navigate(`/movies/${movie.id}`)}
                        >
                            <img
                                src={`https://image.tmdb.org/t/p/w154${movie.poster_path}`}
                                alt={movie.title}
                            />

                            <div className="movie-info">
                                <h3>{movie.title}
                                    <span className="movie-year">
                                        {" "}
                                        ({movie.release_date?.slice(0, 4)})
                                    </span>
                                </h3>
                            </div>
                            {/* vain muokkausoikeuden omaava näkee poistopainikkeen */}
                            {list.canContribute && (
                                <button
                                    className="remove-movie-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleRemoveMovie(movie.id)
                                    }}
                                >
                                    Poista
                                </button>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ListDetailsPage;