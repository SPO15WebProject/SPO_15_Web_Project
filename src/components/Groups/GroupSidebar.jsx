import { Link } from 'react-router-dom'
import RemoveMemberButton from './RemoveMemberButton'
import PromoteMemberButton from './PromoteMemberButton'
import GroupJoinRequests from './GroupJoinRequests'

// ryhmän tiedot saadaan GroupPage-komponentilta propseina
function GroupSidebar({ group, isAdmin, userId, onRemove }) {
    return (
        <aside className="group-panel group-sidebar">
            <section>
                <h2>Tietoa ryhmästä</h2>

                {/* varateksti jos ryhmälle ei ole annettu kuvausta */}
                <p className="group-description">
                    {group.groupdescription || 'Ryhmällä ei ole kuvausta.'}
                </p>
            </section>

            {/* vain suljetun ryhmän ylläpitäjä näkee liittymispyynnöt */}
            {isAdmin && group.inviteonly && (
                <GroupJoinRequests
                    key={`${group.groupid}-${userId}`}
                    groupId={group.groupid}
                    onGroupChange={onRemove}
                />
            )}
            
            <section>
                {/* jäsenmäärä saadaan jäsenlistan pituudesta */}
                <h2>Jäsenet ({group.members.length})</h2>

                <ul className="group-members">
                    {/* muodostetaan jokaisesta jäsenestä oma listarivi */}
                    {group.members.map((member) => (
                        <li key={member.userid}>
                            {/* nimimerkin ensimmäinen kirjain toimii tunnuksena */}
                            <span
                                className="group-member-avatar"
                                aria-hidden="true"
                            >
                                {member.nickname.slice(0, 1).toUpperCase()}
                            </span>

                            <div>
                                <Link
                                    to={`/users/${member.userid}`}
                                    className="group-member-link"
                                >
                                    {member.nickname}
                                </Link>

                                {/* admin merkintä tulee backendistä */}
                                {member.isadmin && (
                                    <small className="group-member-role">Ylläpitäjä</small>
                                )}

                                {/* ylläpitäjä voi antaa muille ylläpitäjäoikeudet */}
                                {isAdmin && !member.isadmin && (
                                    <PromoteMemberButton
                                        group={group}
                                        member={member}
                                        onPromote={onRemove}
                                    />
                                )}

                                {/* ylläpitäjä voi poistaa muita jäseniä */}
                                {isAdmin && String(member.userid) !== String(userId) && (
                                    <RemoveMemberButton
                                        group={group}
                                        member={member}
                                        onRemove={onRemove}
                                    />
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </aside>
    )
}

export default GroupSidebar