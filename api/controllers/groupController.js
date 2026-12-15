import {
    insertGroup,
    findGroupById,
    findMember,
    countAdmins,
    countMembers,
    insertMember,
    promoteMember,
    deleteMember,
    deleteGroupById,
    findAllGroups,
    findGroupMembers,
    findGroupsByUserId,
    updateGroupBannerById,
    insertGroupRequest,
    findGroupRequests,
    deleteGroupRequest,
    acceptGroupRequest
} from "../models/groupModel.js";
import { tmdb } from '../services/tmdbConnection.js';

// POST /CreateGroup — lomakkeelta saadaan nimi, kuvaus ja ryhmän tyyppi.
export const createGroup = async (req, res) => {
    const creatorId = req.user.userid;
    const {
        groupName: rawName,
        groupDescription: rawDescription,
        inviteOnly = false
    } = req.body ?? {};

    // Poistetaan ylimääräiset välilyönnit ja tarkistetaan että tiedot ovat oikein.
    const groupName = typeof rawName === 'string' ? rawName.trim() : '';

    if (!groupName || groupName.length > 255) {
        return res.status(400).json({ error: 'Give the group a name (1-255 characters).' });
    }

    if (rawDescription != null && typeof rawDescription !== 'string') {
        return res.status(400).json({ error: 'Description must be text.' });
    }

    if (typeof inviteOnly !== 'boolean') {
        return res.status(400).json({ error: 'Select an open or invite-only group.' });
    }

    const groupDescription = rawDescription?.trim() || null;

    try {
        const group = await insertGroup(groupName, groupDescription, inviteOnly, creatorId);
        res.status(201).json(group);
    } catch (error) {
        // 23503 = viiteavainvirhe, esim jos ryhmän perustajaa ei löydy
        if (error.code === '23503') {
            return res.status(404).json({ error: 'User not found' });
        }
        console.error('Error creating group:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /AddGroupMember body: { groupId }
export const addGroupMember = async (req, res) => {
    // Käyttäjä liittyy ryhmään omalla kirjautuneella tunnuksellaan.
    const userId = req.user.userid;
    const groupId = Number(req.body?.groupId);

    if (!Number.isInteger(groupId) || groupId <= 0) {
        return res.status(400).json({ error: 'groupId must be a positive integer' });
    }

    try {
        const group = await findGroupById(groupId);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // Suljettuun ryhmään liittyminen edellyttää pyyntöä tai kutsua ryhmään.
        if (group.inviteonly) {
            return res.status(403).json({
                error: 'This group requires a join request or invitation'
            });
        }

        // Käyttäjä lisätään oletuksena tavalliseksi jäseneksi
        const member = await insertMember(groupId, userId);
        res.status(201).json(member);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'User is already a member of this group' });
        }
        if (error.code === '23503') {
            return res.status(404).json({ error: 'User not found' });
        }
        console.error('Error adding group member:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// DELETE /RemoveGroupMember body: { groupId, userId }
export const removeGroupMember = async (req, res) => {
    // Pyynnön tekijä tunnistetaan kirjautumistiedosta
    const requesterId = req.user.userid;
    const { groupId, userId } = req.body ?? {};

    if (!groupId || !userId) {
        return res.status(400).json({ error: 'groupId and userId are required' });
    }

    try {
        const requester = await findMember(groupId, requesterId);
        const requesterIsAdmin = requester?.isadmin === true;
        const isSelf = String(userId) === String(requesterId);

        if (!requesterIsAdmin && !isSelf) {
            return res.status(403).json({ error: 'Only group admins can remove other members' });
        }

        const target = await findMember(groupId, userId);
        if (!target) {
            return res.status(404).json({ error: 'User is not a member of this group' });
        }
        // ryhmässä pitää olla vähintään yksi admin, jos muita jäseniä on jäljellä
        if (target.isadmin) {
            const admins = await countAdmins(groupId);
            const members = await countMembers(groupId);
            if (admins === 1 && members > 1) {
                return res.status(409).json({
                    error: 'Cannot remove the last admin while other members remain'
                });
            }
            else if (admins === 1 && members === 1) {
                await deleteGroupById(groupId);
                return res.status(200).json({ success: true, message: 'Last admin removed, group deleted' });
            }
        }

        await deleteMember(groupId, userId);
        res.status(200).json({ success: true, message: 'Member removed' });
    } catch (error) {
        console.error('Error removing group member:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// PATCH /PromoteGroupMember body: { groupId, userId }
export const promoteGroupMember = async (req, res) => {
    const requesterId = req.user.userid;
    const groupId = Number(req.body?.groupId);
    const userId = Number(req.body?.userId);

    if (!Number.isInteger(groupId) || groupId <= 0 ||
        !Number.isInteger(userId) || userId <= 0) {
        return res.status(400).json({ error: 'groupId and userId must be positive integers' });
    }

    try {
        // Vain ryhmän ylläpitäjä voi antaa ylläpitäjäoikeuksia
        const requester = await findMember(groupId, requesterId);
        if (requester?.isadmin !== true) {
            return res.status(403).json({ error: 'Only group admins can promote members' });
        }

        const target = await findMember(groupId, userId);
        if (!target) {
            return res.status(404).json({ error: 'User is not a member of this group' });
        }

        if (target.isadmin) {
            return res.status(409).json({ error: 'User is already a group admin' });
        }

        const member = await promoteMember(groupId, userId);
        if (!member) {
            return res.status(404).json({ error: 'User is not a member of this group' });
        }

        res.status(200).json(member);
    } catch (error) {
        console.error('Error promoting group member:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// DELETE /DeleteGroup/:groupId
export const deleteGroup = async (req, res) => {
    const { groupId } = req.params;

    // Ryhmän ylläpitäjyys tarkistetaan kirjautuneelta käyttäjältä
    const requesterId = req.user.userid;

    try {
        const group = await findGroupById(groupId);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        const requester = await findMember(groupId, requesterId);
        if (!requester?.isadmin) {
            return res.status(403).json({ error: 'Only group admins can delete the group' });
        }

        await deleteGroupById(groupId);
        res.status(200).json({ success: true, message: 'Group deleted' });
    } catch (error) {
        console.error('Error deleting group:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
// GET /GetAllGroups
export const getAllGroups = async (req, res) => {
    try {
        const groups = await findAllGroups();
        res.status(200).json(groups);
    } catch (error) {
        console.error('Error fetching groups:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /GetGroupById/:groupId
export const getGroupById = async (req, res) => {
    const { groupId } = req.params;

    try {
        const group = await findGroupById(groupId);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }
        const members = await findGroupMembers(groupId);
        res.status(200).json({ ...group, members });
    } catch (error) {
        console.error('Error fetching group:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /GetMyGroups
export const getMyGroups = async (req, res) => {
    try {
        // käyttäjä tunnistetaan kirjautumistiedoista
        const userId = req.user?.userid;

        if (!userId) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        // haetaan käyttäjän ryhmät yhdellä tietokantakyselyllä
        const myGroups = await findAllGroups(userId);

        res.status(200).json(myGroups);
    } catch (error) {
        console.error('Error fetching user groups:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// GET /GetGroupsByUser/:userId
export const getGroupsByUser = async (req, res) => {
    const { userId } = req.params;

    try {
        const groups = await findGroupsByUserId(userId);
        res.status(200).json(groups);

    } catch (error) {
        console.error('Error fetching user groups:', error);
        res.status(500).json({ error: 'Internal server error' });

    }

};

// PATCH /UpdateGroupBanner/:groupId — body: { movieId }
export const updateGroupBanner = async (req, res) => {
    const groupId = Number(req.params.groupId);
    const movieId = req.body?.movieId;

    // käyttäjä tunnistetaan kirjautumistiedoista, ei pyynnön sisällöstä
    const requesterId = req.user.userid;

    if (!Number.isInteger(groupId) || groupId <= 0 ||
        !Number.isInteger(movieId) || movieId <= 0) {
        return res.status(400).json({
            error: 'groupId and movieId must be positive integers'
        });
    }

    try {
        const group = await findGroupById(groupId);
        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // vain tämän ryhmän ylläpitäjä saa vaihtaa kansikuvan
        const requester = await findMember(groupId, requesterId);
        if (requester?.isadmin !== true) {
            return res.status(403).json({
                error: 'Only group admins can change the banner'
            });
        }

        // haetaan kuvan polku suoraan TMDB:stä valitun elokuvan perusteella
        const { data } = await tmdb().get(`/movie/${movieId}`, {
            params: { language: 'fi-FI' }
        });

        if (!data.backdrop_path) {
            return res.status(400).json({
                error: 'This movie has no backdrop image'
            });
        }

        const updatedGroup = await updateGroupBannerById(
            groupId,
            movieId,
            data.backdrop_path
        );

        // jos ryhmä on voitu poistaa hakemisen ja tallentamisen välissä
        if (!updatedGroup) {
            return res.status(404).json({ error: 'Group not found' });
        }

        res.status(200).json(updatedGroup);
    } catch (error) {
        if (error.response?.status === 404) {
            return res.status(404).json({ error: 'Movie not found' });
        }

        console.error('Error updating group banner:', error.message);
        res.status(500).json({ error: 'Failed to update group banner' });
    }
};

// tarkistetaan että tunniste mahtuu tietokannan integer-kenttään
function isValidId(id) {
    return Number.isInteger(id) && id > 0 && id <= 2147483647; // max integer arvo
}

// lähetetään liittymispyyntö omalla käyttäjätunnuksella
export const createGroupRequest = async (req, res) => {
    const groupId = Number(req.params.groupId);
    const userId = req.user.userid;

    if (!isValidId(groupId)) {
        return res.status(400).json({ error: 'Invalid groupId' });
    }

    try {
        const group = await findGroupById(groupId);

        if (!group) {
            return res.status(404).json({ error: 'Group not found' });
        }

        // avoimeen ryhmään voi liittyä suoraan
        if (!group.inviteonly) {
            return res.status(400).json({
                error: 'Open groups can be joined directly'
            });
        }

        // tarkistetaan onko käyttäjä jo jäsen
        if (await findMember(groupId, userId)) {
            return res.status(409).json({ error: 'Already a member' });
        }

        const created = await insertGroupRequest(groupId, userId);

        return res.status(created ? 201 : 200).json({ pending: true });
    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({ error: 'Group or user not found' });
        }

        console.error('Error creating group request:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// ylläpitäjälle näytetään pyynnöt ja muille vain oma tilanne
export const getGroupRequests = async (req, res) => {
    const groupId = Number(req.params.groupId);
    const userId = req.user.userid;

    if (!isValidId(groupId)) {
        return res.status(400).json({ error: 'Invalid groupId' });
    }

    try {
        const member = await findMember(groupId, userId);
        const requests = await findGroupRequests(groupId);

        if (member?.isadmin === true) {
            return res.json({ requests });
        }

        // tarkistetaan onko käyttäjä jo lähettänyt pyynnön
        const pending = requests.some(row =>
            String(row.userid) === String(userId)
        );

        return res.json({ pending });
    } catch (error) {
        console.error('Error fetching group requests:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};

// vain ryhmän ylläpitäjä voi hyväksyä tai hylätä pyynnön
export const reviewGroupRequest = async (req, res) => {
    const groupId = Number(req.params.groupId);
    const { userId, accept } = req.body ?? {};

    if (!isValidId(groupId) || !isValidId(userId) ||
        typeof accept !== 'boolean') {
        return res.status(400).json({
            error: 'Invalid groupId, userId or accept'
        });
    }

    try {
        // tarkistetaan kirjautuneen käyttäjän ylläpito-oikeudet
        const admin = await findMember(groupId, req.user.userid);

        if (admin?.isadmin !== true) {
            return res.status(403).json({
                error: 'Only group admins can review requests'
            });
        }

        // hyväksytään tai poistetaan pyyntö valinnan perusteella
        const result = accept
            ? await acceptGroupRequest(groupId, userId)
            : await deleteGroupRequest(groupId, userId);

        if (!result) {
            return res.status(404).json({ error: 'Request not found' });
        }

        return res.json({ accepted: accept });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Already a member' });
        }

        console.error('Error reviewing group request:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
};