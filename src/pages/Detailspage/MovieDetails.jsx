import { useState, useEffect } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import useMovies from "../../hooks/Usemovies";
import { useAuth } from "../../context/AuthContext";

import MovieInformation from "./MovieInformation";
import MovieCast from "./MovieCast";
import MovieReviews from "./MovieReviews";

import "./MovieDetails.css";

// Elokuvan infosivun pääkomponentti.
function MovieDetails() {
  // Luetaan elokuvan ID sivun osoitteesta.
  const { id } = useParams();

  // Palataan selaushistorian edelliselle sivulle.
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  // Hook hakee elokuvan ja katsoo lataus- ja virhetilan.
  const {
    movies: movie,
    loading,
    error
  } = useMovies(`/movies/${id}`);

  const [lists, setLists] = useState([]);
  const [selectedList, setSelectedList] = useState("");

  // Kortilta saadut tiedot ovat heti käytettävissä.
  const passedMovie = location.state?.movie;

  // Näytetään vain osoitteen ID:tä vastaavan elokuvan tietoja.
  const previewMovie =
    passedMovie && String(passedMovie.id) === id
      ? passedMovie
      : null;

  const fetchedMovie =
    movie && String(movie.id) === id
      ? movie
      : null;

  // Käytetään uusimpia tietoja tai kortin tietoja.
  const displayedMovie = fetchedMovie ?? previewMovie;

  // Haetaan kirjautuneen käyttäjän omat listat sekä ryhmien listat joihin hän voi lisätä elokuvia.
  useEffect(() => {
    const fetchLists = async () => {
      try {
        const response = await fetch(
          `/api/db/GetEditableLists`,
          {
            credentials: "include",
          }
        );

        const data = await response.json();
        setLists(Array.isArray(data) ? data : []);
      } catch (fetchError) {
        console.error("Listojen haku epäonnistui:", fetchError);
      }
    };

    if (user?.userid) {
      fetchLists();
    }
  }, [user]);

  // Elokuvan lisääminen käyttäjän valitsemaan listaan.
  const handleAddToList = async () => {
    if (!selectedList) {
      alert("Valitse lista ensin.");
      return;
    }

    if (!displayedMovie?.id) {
      alert("Elokuvan tietoja ei ole saatavilla.");
      return;
    }

    try {
      const response = await fetch(
        "/api/db/AddMovieToList",
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            // Lähetetään listan id ja TMDB-elokuvan id backendille.
            listId: Number(selectedList),
            movieId: displayedMovie.id,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Lisäys epäonnistui");
      }

      alert("Elokuva lisätty listalle!");
    } catch (addError) {
      console.error(addError);
      alert(addError.message);
    }
  };

  return (
    <section className="movie-details">

      {/* Palataan edelliselle sivulle. */}
      <button
        type="button"
        className="movie-back-button"
        onClick={() => navigate(-1)}
      >
        ← Takaisin
      </button>

      {/* Latausviesti, jos näytettäviä tietoja ei ole. */}
      {loading && !displayedMovie && (
        <p>Ladataan elokuvan tietoja...</p>
      )}

      {/* Virhe ilmoitetaan myös silloin, kun kortin tiedot näkyvät. */}
      {error && <p role="alert">{error}</p>}

      {/* Elokuvan perustiedot ja näyttelijät. */}
      {displayedMovie && (
        <div className="movie-info-panel">

          <MovieInformation
            displayedMovie={displayedMovie}
            fetchedMovie={fetchedMovie}
          />

          {fetchedMovie && (
            <MovieCast
              key={id}
              movie={fetchedMovie}
            />
          )}

        </div>
      )}

      {/* Elokuvan lisääminen kirjautuneen käyttäjän listalle. */}
      {user && displayedMovie && (
        <div className="add-to-list-container">
          <select
            value={selectedList}
            onChange={(e) => setSelectedList(e.target.value)}
          >
            <option value="">Valitse lista</option>

            {lists.map((list) => (
              <option
                key={list.listid}
                value={list.listid}
              >
                {list.listname}
                {list.groupname ? ` (Ryhmä: ${list.groupname})` : ""}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="add-to-list-btn"
            onClick={handleAddToList}
          >
            Lisää listalle
          </button>
        </div>
      )}

      {/* Arvostelulomake ja käyttäjien arvostelut. */}
      {displayedMovie && (
        <MovieReviews displayedMovie={displayedMovie} />
      )}

    </section>
  );
}

export default MovieDetails;