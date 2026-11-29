import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./ListDetailsPage.css";

const ListDetailsPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [list, setList] = useState(null);
    const [movieDetails, setMovieDetails] = useState([]);


    //Haetaan url:ssa olevan listan tiedot tietokannasta.
    useEffect(() => {
        const fetchList = async () => {
            try {
                const response = await axios.get(
                    `/api/db/GetListById/${id}`,
                    { withCredentials: true }
                );


                setList(response.data);
            } catch (error) {
                console.error("Listan haku epäonnistui", error);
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
            await axios.delete(
                `/api/db/RemoveMovieFromList/${list.listid}/${movieId}`,
                {
                    withCredentials: true,
                }
            );

            setMovieDetails((prev) =>
                prev.filter(
                    (movie) => movie.id !== movieId
                )
            );

        } catch (error) {
            console.error(
                "Elokuvan poistaminen epäonnistui:",
                error
            );
        }
    };

    //Haetaan tarkemmat elokuvan tiedot TMDB APIn kautta.
    useEffect(() => {
        const fetchMovieDetails = async () => {
            if (!list?.movies.length) return;

            try {
                //Haetaan kaikkien listalla olevien elokuvien tiedot samanaikaisesti.
                const responses = await Promise.all(
                    list.movies.map((movieId) =>
                        axios.get(`/movies/${movieId}`)
                    )
                );

                setMovieDetails(
                    responses.map((response) => response.data)
                );
            } catch (error) {
                console.error("Elokuvien haku epäonnistui: ", error);
            }
        };

        fetchMovieDetails();
    }, [list]);

    if (!list) {
        return <div>Ladataan..</div>;
    }



    return (
        <div className="list-details-container">
            <h2>{list.listname}</h2>

            <p>{list.listdescription}</p>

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
                            <button
                                className="remove-movie-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveMovie(movie.id)
                                }}
                            >
                                Poista
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ListDetailsPage;
