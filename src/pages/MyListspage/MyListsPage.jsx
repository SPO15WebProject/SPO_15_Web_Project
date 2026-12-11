import { useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../../components/Icon/Icon";
import "./MyListsPage.css";

const MyListsPage = () => {
    const { user, loading } = useAuth();
    const navigate = useNavigate();

    const [lists, setLists] = useState([]);
    const [error, setError] = useState("");
    const [listName, setListName] = useState("");
    const [listDescription, setListDescription] = useState("");

    //Haetaan kirjautuneen käyttäjän omat listat tietokannasta.
    const fetchLists = async () => {
        try {
            setError("");
            const response = await fetch(
                `/api/db/GetListsByUser/${user.userid}`,
                {
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Listojen haku epäonnistui");
            }

            const data = await response.json();
            console.log(JSON.stringify(data, null, 2));
            setLists(data);
        } catch (err) {
            console.error("Listojen haku epäonnistui:", err);
            setError(err.message || "Listojen haku epäonnistui");
        }
    };

    //Haetaan käyttäjän listat, kun käyttäjän tiedot ovat latautuneet.
    useEffect(() => {
        if (user) {
            fetchLists();
        }
    }, [user]);

    //Uuden listan luominen.
    const handleCreateList = async () => {
        if (!listName.trim()) return;

        try {
            setError("");
            const response = await fetch("/api/db/CreateList", {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    listName,
                    listDescription,
                }),
            });

            if (!response.ok) {
                throw new Error("Listan luonti epäonnistui");
            }

            setListName("");
            setListDescription("");

            fetchLists();
        } catch (err) {
            console.error("Listan luonti epäonnistui:", err);
            setError(err.message || "Listan luonti epäonnistui");
        }
    };

    //Listan poistaminen
    const handleDelete = async (listId) => {
        const confirmed = window.confirm(
            "Haluatko varmasti poistaa listan?"
        );

        if (!confirmed) return;

        try {
            setError("");
            const response = await fetch(
                `/api/db/DeleteList/${listId}`,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            if (!response.ok) {
                throw new Error("Listan poistaminen epäonnistui");
            }

            setLists((prevLists) =>
                prevLists.filter((list) => list.listid !== listId)
            );
        } catch (err) {
            console.error("Listan poistaminen epäonnistui:", err);
            setError(err.message || "Listan poistaminen epäonnistui");
        }
    };

    if (loading) {
        return <div>Ladataan...</div>;
    }




    return (
        <div className="mylists-container">
            <button
                type="button"
                className="movie-back-button"
                onClick={() => navigate(-1)}
            >
                ← Takaisin
            </button>

            <h3 className="mylists-title">Omat listat</h3>

            <h2 className="section-title">
                Luo uusi lista
            </h2>

            <div className="create-list-container">
                <input
                    type="text"
                    placeholder="Listan nimi"
                    value={listName}
                    onChange={(e) => setListName(e.target.value)}
                />

                <textarea
                    placeholder="Kuvaus (valinnainen)"
                    value={listDescription}
                    onChange={(e) => setListDescription(e.target.value)}
                />

                <button onClick={handleCreateList}>
                    Luo lista
                </button>
            </div>

            {error && <p>{error}</p>}

            {lists.length === 0 ? (
                <p className="empty-message">
                    Sinulla ei ole vielä listoja.
                </p>
            ) : (
                <div className="lists-grid">
                    {lists.map((list) => (
                        <div
                            key={list.listid}
                            className="list-card"
                            onClick={() => {
                                console.log("Korttia klikattu", list.listid);
                                //avataan listan tarkemmat tiedot
                                navigate(`/lists/${list.listid}`);
                            }}
                        >
                            <button
                                className="delete-list-btn"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(list.listid);
                                }}
                            >
                                Poista
                            </button>

                            <Icon name="film" size={32} />

                            <h3>{list.listname}</h3>

                            <p>{list.listdescription || "Ei kuvausta"}</p>

                            <div className="list-info">
                                {list.moviecount} elokuvaa
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyListsPage;