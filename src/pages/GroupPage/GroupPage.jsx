import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import useMovies from '../../hooks/Usemovies'
import GroupHeader from './GroupHeader'
import GroupContent from './GroupContent'
import GroupSidebar from './GroupSidebar'
import './GroupPage.css'

function GroupPage() {
    const { groupId } = useParams()
    const { user, loading: authLoading } = useAuth()

    //useMovies hook hakee datan
    //tehdään palautetusta arvosta ryhmä
    const { movies: group, loading, error, refetch } = useMovies(
        `/api/db/GetGroupById/${groupId}`
    )

    //varmistetaan että ryhmä vastaa osoitteen id:tä
    const currentGroup = group && String(group.groupid) === groupId
        ? group
        : null

    if (error) {
        return <p role="alert">Ryhmän tietoja ei löytynyt</p>
    }

    if (loading || !currentGroup) {
        return <p role="status">Ladataan ryhmän tietoja...</p>
    }

    // tarkistetaan löytyykö kirjautunut käyttäjä ryhmän jäsenlistasta
    const currentMember = currentGroup.members.find(
        (member) => String(member.userid) === String(user?.userid)
    )
    const isMember = Boolean(currentMember)
    const isAdmin = currentMember?.isadmin === true

    return (
        <section className="group-page">
            <nav className="group-navigation" aria-label="Ryhmäsivun navigointi">
                <Link to="/profile/groups" className="group-action">Omat ryhmät</Link>
                <Link to="/groups" className="group-action">Takaisin ryhmäselaukseen</Link>
                <Link to="/" className="group-action">Takaisin etusivulle</Link>
            </nav>

            <GroupHeader
                group={currentGroup}
                isMember={isMember}
                userId={user?.userid}
                authLoading={authLoading}
                onJoin={refetch}
            />

            <div className="group-layout">
                {/* nollaa osion ryhmän vaihtuessa */}
                <GroupContent
                    key={currentGroup.groupid}
                    groupId={currentGroup.groupid}
                    isMember={isMember}
                    isAdmin={isAdmin}
                    authLoading={authLoading}
                />

                <GroupSidebar
                    group={currentGroup}
                    isAdmin={isAdmin}
                    userId={user?.userid}
                    onRemove={refetch}
                />
            </div>
        </section>
    )
}

export default GroupPage