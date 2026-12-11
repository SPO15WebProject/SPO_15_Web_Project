import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLayoutEffect } from 'react'
import { useBrowseScroll } from '../../hooks/useMovieBrowse'
import useMovies from '../../hooks/Usemovies'
import GroupHeader from '../../components/Groups/GroupHeader'
import GroupContent from '../../components/Groups/GroupContent'
import GroupSidebar from '../../components/Groups/GroupSidebar'
import '../../components/Groups/Groups.css'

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

    // avataan ryhmä sivun alusta tietojen latautuessa
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }, [groupId])

    useBrowseScroll(Boolean(currentGroup))

    if (error && !currentGroup) {
        return <p role="alert">Ryhmän tietoja ei löytynyt</p>
    }

    if (!currentGroup) {
        return <p role="status">Ladataan ryhmän tietoja...</p>
    }

    // tarkistetaan löytyykö kirjautunut käyttäjä ryhmän jäsenlistasta
    const currentMember = currentGroup.members.find(
        (member) => String(member.userid) === String(user?.userid)
    )
    const isMember = Boolean(currentMember)
    const isAdmin = currentMember?.isadmin === true

    return (
        <section className="group-page" aria-busy={loading}>
            {error && (
                <p role="alert">
                    Ryhmän päivittäminen epäonnistui. Näytetään aiemmin haetut tiedot.
                </p>
            )}
            <nav className="group-navigation" aria-label="Ryhmäsivun navigointi">
                <Link to="/profile/groups" className="group-action">Omat ryhmät</Link>
                <Link to="/groups" className="group-action">Takaisin ryhmäselaukseen</Link>
                <Link to="/" className="group-action">Takaisin etusivulle</Link>
            </nav>

            <GroupHeader
                group={currentGroup}
                isMember={isMember}
                isAdmin={isAdmin}
                userId={user?.userid}
                authLoading={authLoading}
                onJoin={refetch}
                onBannerChange={refetch}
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