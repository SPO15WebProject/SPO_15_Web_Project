import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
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
            const response = await axios.get(
                `/api/db/GetListsByUser/${user.userid}`,
                { withCredentials: true }
            );

            console.log(JSON.stringify(response.data, null, 2));


            setLists(response.data);
        } catch (err) {
            console.error("Listojen haku epäonnistui:", err);
            setError("Listojen haku epäonnistui");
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
            await axios.post(
                "/api/db/CreateList",
                {
                    listName,
                    listDescription,
                },
                {
                    withCredentials: true,
                }
            );



            setListName("");
            setListDescription("");

            fetchLists();
        } catch (err) {
            console.error("Listan luonti epäonnistui:");
        }
    };

    //Listan poistaminen
    const handleDelete = async (listId) => {
        const confirmed = window.confirm(
            "Haluatko varmasti poistaa listan?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `/api/db/DeleteList/${listId}`,
                {
                    withCredentials: true,
                }
            );

            setLists((prevLists) =>
                prevLists.filter(
                    (list) => list.listid !== listId
                )
            );
        } catch (error) {
            console.error(
                "Listan poistaminen epäonnistui:",
                error
            );
        }
    };

    if (loading) {
        return <div>Ladataan...</div>;
    }




    return (
        <div className="mylists-container">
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
