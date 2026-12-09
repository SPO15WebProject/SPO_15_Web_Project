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
        <div className="own-profile-page">
            <div className="profile-card">

                <h2>Oma profiili</h2>

                {loading ? (
                    <p>Ladataan profiilia...</p>
                ) : !user ? (
                    <p>
                        <Link to="/Login">Kirjaudu sisään nähdäksesi profiilisi.</Link>
                    </p>
                ) : (
                    <>
                        <section className="profile-section">
                            <div className="profile-header">
                                <div className="profile-avatar">
                                    <Icon name="user" size={38} />
                                </div>

                                <div className="profile-info">
                                    <h3>{user?.nickname}</h3>
                                    <p>{user?.email}</p>
                                </div>
                            </div>
                        </section>

                        <section className="profile-section">
                            <h3>Oma sisältö</h3>

                            <div className="profile-actions">
                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/profile/reviews")}
                                >
                                    <Icon name="film" size={32} />
                                    Omat arvostelut
                                </button>

                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/profile/groups")}
                                >
                                    <Icon name="group" size={32} />
                                    Omat ryhmät
                                </button>

                                <button
                                    className="profile-action-btn"
                                    onClick={() => navigate("/mylists")}
                                >
                                    <Icon name="film" size={32} />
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