import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Icon from "../../components/Icon/Icon";
import "./ProfilePage.css";

function ProfilePage() {
    const { user, loading, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate("/");
    };

    return (
        <div className="profile-page">
            <div className="profile-card">

                <h2>Profiili</h2>

                {loading ? (
                    <p>Ladataan profiilia...</p>
                ) : !user ? (
                    <p>
                        <Link to="/Login">Kirjaudu sisään nähdäksesi profiilisi.</Link>
                    </p>
                ) : (
                    <>
                        <section className="profile-section">
                            <h3>Tilin tiedot</h3>

                            <div className="profile-info">
                                <p>
                                    <strong>Nimimerkki:</strong>{" "}
                                    {user?.nickname}
                                </p>

                                <p>
                                    <strong>Sähköposti:</strong>{" "}
                                    {user?.email}
                                </p>
                            </div>
                        </section>

                        <section className="profile-section">
                            <h3>Oma sisältö</h3>

                            <div className="profile-actions">
                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/profile/reviews")}
                                >
                                    Omat arvostelut
                                </button>

                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/profile/groups")}
                                >
                                    Omat ryhmät
                                </button>

                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/mylists")}
                                >
                                    Omat listat
                                </button>
                            </div>
                        </section>

                        <section className="profile-section">
                            <h3>Tili</h3>

                            <div className="profile-actions">
                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/account")}
                                >
                                    <Icon name="settings" size={20} />
                                    Asetukset
                                </button>

                                <button
                                    className="profile-action-btn"
                                    onClick={handleLogout}
                                >
                                    <Icon name="logout" size={20} />
                                    Kirjaudu ulos
                                </button>
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
}

export default ProfilePage;