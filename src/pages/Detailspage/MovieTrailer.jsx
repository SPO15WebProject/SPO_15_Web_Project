import { useRef, useState } from "react";

function MovieTrailer({ videos }) {
  const dialogRef = useRef(null);
  const [isOpen, setIsOpen] = useState(false);

  // Suodatetaan YouTube-trailerit, joilla on kelvollinen videotunniste.
  const trailers = (videos?.results || []).filter(video =>
    video.site === "YouTube" &&
    video.type === "Trailer" &&
    /^[a-zA-Z0-9_-]{11}$/.test(video.key)
  );

  // Suositaan virallisia suomen- ja englanninkielisiä trailereita.
  const trailer =
    trailers.find(video => video.official && video.iso_639_1 === "fi") ||
    trailers.find(video => video.official && video.iso_639_1 === "en") ||
    trailers.find(video => video.official) ||
    trailers[0];

  // Painiketta ei näytetä, jos traileria ei löydy.
  if (!trailer) return null;

  function openTrailer() {
    dialogRef.current.showModal();
    setIsOpen(true);
  }

  function closeTrailer() {
    dialogRef.current.close();
  }

  return (
    <>
      <button
        type="button"
        className="movie-trailer-button"
        onClick={openTrailer}
      >
        ▶ Katso traileri
      </button>

      <dialog
        ref={dialogRef}
        className="movie-trailer-dialog"
        aria-label="Elokuvan traileri"
        onClose={() => setIsOpen(false)}
      >
        <button
          type="button"
          className="movie-trailer-close"
          onClick={closeTrailer}
          aria-label="Sulje traileri"
        >
          ×
        </button>

        {/* Video ladataan vasta trailerin avaamisen jälkeen. */}
        {isOpen && (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
            title="Elokuvan traileri"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        )}
      </dialog>
    </>
  );
}

export default MovieTrailer;