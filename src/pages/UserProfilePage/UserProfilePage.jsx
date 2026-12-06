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
    const [groups, setGroups] = useState([]);
    const [lists, setLists] = useState([]);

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

            <h1 className="profile-username">
                {profileUser.nickname}
            </h1>


            <div className="profile-content">

                <div className="profile-reviews">

                    <h3>Käyttäjän arvostelut</h3>

                    {reviews.length === 0 ? (
                        <p>Ei arvosteluja.</p>
                    ) : (
                        reviews.map((review) => (
                            <div
                                key={review.id}
                                className="review-card"
                            >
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

                <div>

                    <div className="profile-groups">

                        <h3>Käyttäjän ryhmät</h3>

                        {groups.length === 0 ? (
                            <p>Ei ryhmiä.</p>
                        ) : (
                            groups.map((group) => (
                                <div
                                    key={group.groupid}
                                    className="group-card"
                                >
                                    {group.groupname}
                                </div>
                            ))
                        )}

                    </div>

                    <div className="profile-lists">

                        <h3>Käyttäjän listat</h3>

                        {lists.length === 0 ? (
                            <p>Ei listoja.</p>
                        ) : (
                            lists.map((list) => (
                                <Link
                                    key={list.listid}
                                    to={`/lists/${list.listid}`}
                                    className="list-card"
                                >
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