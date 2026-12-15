import GroupBanner from '../GroupBanner/GroupBanner'
import LeaveGroupButton from './LeaveGroupButton'
import JoinGroupButton, { RequestJoinButton } from './JoinGroupButton'
import GroupBannerSelector from '../GroupBanner/GroupBannerSelector'

// group ja isMember saadaan sivulta propseina
function GroupHeader({ group, isMember, isAdmin, userId, authLoading, onJoin, onBannerChange }) {
    const memberCount = group.members.length

    return (
        <>
            {/* valintapainike bannerin päälle */}
            <div className="group-banner-area">
                <GroupBanner bannerPath={group.bannerpath} large />

                {/* valinta näytetään vain ryhmän ylläpitäjälle */}
                {!authLoading && isAdmin && (
                    <GroupBannerSelector
                        key={group.groupid}
                        groupId={group.groupid}
                        onSaved={onBannerChange}
                    />
                )}
            </div>

            <header className="group-details-header">
                <div className="group-identity">
                    {/* ryhmän ensimmäinen kirjain toimii tunnuksena */}
                    <span
                        className="group-avatar group-avatar-large"
                        aria-hidden="true"
                    >
                        {group.groupname.slice(0, 1).toUpperCase()}
                    </span>

                    <div>
                        <h1>{group.groupname}</h1>

                        {/* jäsenmäärä ja ryhmän tyyppi */}
                        <p>
                            {memberCount}{' '}
                            {memberCount === 1 ? 'jäsen' : 'jäsentä'}
                            {' · '}
                            {group.inviteonly ? 'Suljettu ryhmä' : 'Avoin ryhmä'}
                        </p>
                    </div>
                </div>

                {/* nämä merkinnät näytetään vain jos käyttäjä kuuluu ryhmään */}
                {isMember && (
                    <div className="group-member-actions">
                        <span className="group-membership">Olet jäsen</span>
                        <LeaveGroupButton group={group} userId={userId} />
                    </div>
                )}

                {/* suljettuun ryhmään lähetetään pyyntö ja avoimeen liitytään suoraan */}
                {!authLoading && userId && !isMember && (
                    <div className="group-member-actions">
                        {group.inviteonly ? (
                            <RequestJoinButton
                                key={`${group.groupid}-${userId}`}
                                groupId={group.groupid}
                                onJoin={onJoin}
                            />
                        ) : (
                            <JoinGroupButton group={group} onJoin={onJoin} />
                        )}
                     </div>
                )}
            </header>
        </>
    )
}

export default GroupHeader