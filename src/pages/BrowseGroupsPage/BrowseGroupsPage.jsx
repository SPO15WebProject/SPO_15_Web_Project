import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import GroupBrowser from '../../components/Groups/GroupBrowser'
import '../../components/Groups/Groups.css'

function BrowseGroupsPage() {
    const { user, loading } = useAuth()

    // tarkistetaan että kyseessä on kirjautunut käyttäjä
    if (loading) {
        return <p role="status">Tarkistetaan kirjautumistietoja...</p>
    }

    if (!user) {
        return (
            <p>
                <Link to="/login">Kirjaudu sisään</Link> selataksesi ryhmiä.
            </p>
        )
    }

    // ryhmät palautetaan kirjautumisen tarkistuksen jälkeen
    return <GroupBrowser />
}

export default BrowseGroupsPage