import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./UserProfilePage.css";

function UserProfilePage() {
    const { user, loading: authLoading } = useAuth();
    const { userId } = useParams();

    const [profileUser, setProfileUser] = useState(null);
    const [loading, setLoading] = useState(true);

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

        fetchUser();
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
            <div className="profile-card">
                <h2>Profiili</h2>

                <div className="profile-info">
                    <p>
                        <strong>Nimimerkki:</strong> {profileUser.nickname}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default UserProfilePage;