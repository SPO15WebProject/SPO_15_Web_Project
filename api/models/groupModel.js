import { pool } from "./db.js";

export const insertGroup = async (groupName, groupDescription, inviteOnly, creatorId) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const groupResult = await client.query(
            `INSERT INTO Groups (groupName, groupDescription, inviteOnly)
             VALUES ($1, $2, $3)
             RETURNING groupId, groupName, groupDescription, inviteOnly`,
            [groupName, groupDescription ?? null, inviteOnly ?? false]
        );
        const group = groupResult.rows[0];
        await client.query(
            `INSERT INTO Group_members (groupId, userId, isAdmin)
             VALUES ($1, $2, TRUE)`,
            [group.groupid, creatorId]
        );
        await client.query('COMMIT');
        return group;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export const findGroupById = async (groupId) => {
    const result = await pool.query(
        'SELECT * FROM Groups WHERE groupId = $1',
        [groupId]
    );
    return result.rows[0] ?? null;
};

export const findMember = async (groupId, userId) => {
    const result = await pool.query(
        'SELECT * FROM Group_members WHERE groupId = $1 AND userId = $2',
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};

export const countAdmins = async (groupId) => {
    const result = await pool.query(
        'SELECT COUNT(*)::int AS count FROM Group_members WHERE groupId = $1 AND isAdmin = TRUE',
        [groupId]
    );
    return result.rows[0].count;
};

export const countMembers = async (groupId) => {
    const result = await pool.query(
        'SELECT COUNT(*)::int AS count FROM Group_members WHERE groupId = $1',
        [groupId]
    );
    return result.rows[0].count;
};

export const insertMember = async (groupId, userId, isAdmin = false) => {
    const result = await pool.query(
        `INSERT INTO Group_members (groupId, userId, isAdmin)
         VALUES ($1, $2, $3)
         RETURNING groupId, userId, isAdmin`,
        [groupId, userId, isAdmin]
    );
    return result.rows[0];
};

export const promoteMember = async (groupId, userId) => {
    const result = await pool.query(
        `UPDATE Group_members SET isAdmin = TRUE
         WHERE groupId = $1 AND userId = $2
         RETURNING groupId, userId, isAdmin`,
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};

export const deleteMember = async (groupId, userId) => {
    const result = await pool.query(
        `DELETE FROM Group_members WHERE groupId = $1 AND userId = $2
         RETURNING groupId, userId`,
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};

export const deleteGroupById = async (groupId) => {
    const result = await pool.query(
        'DELETE FROM Groups WHERE groupId = $1 RETURNING groupId',
        [groupId]
    );
    return result.rows[0] ?? null;
};

export const findAllGroups = async (userId = null) => {
    // jos käyttäjätunnus annetaan, haetaan vain käyttäjän omat ryhmät
    const result = await pool.query(
        `SELECT g.groupId, g.groupName, g.groupDescription, g.inviteOnly, g.bannerMovieId, g.bannerPath,
                COUNT(gm.userId)::int AS memberCount
         FROM Groups g
         LEFT JOIN Group_members gm ON gm.groupId = g.groupId
         WHERE $1::int IS NULL OR EXISTS (
             SELECT 1 FROM Group_members
             WHERE groupId = g.groupId AND userId = $1
         )
         GROUP BY g.groupId
         ORDER BY g.groupId`,
        [userId]
    );
    return result.rows;
};

export const findGroupMembers = async (groupId) => {
    const result = await pool.query(
        `SELECT u.userId, u.nickname, gm.isAdmin
         FROM Group_members gm
         JOIN Users u ON u.userId = gm.userId
         WHERE gm.groupId = $1
         ORDER BY gm.isAdmin DESC, u.nickname`,
        [groupId]
    );
    return result.rows;
};

export const findGroupsByUserId = async (userId) => {

    const result = await pool.query(
    `SELECT g.groupId, g.groupName, g.groupDescription
   FROM Groups g
   JOIN Group_members gm ON gm.groupId = g.groupId
   WHERE gm.userId = $1
   ORDER BY g.groupName`,
    [userId]

    );

    return result.rows;

};

export const updateGroupBannerById = async (groupId, movieId, bannerPath) => {
    
    const result = await pool.query(
        `UPDATE Groups
        SET bannerMovieId = $2, bannerPath = $3
        WHERE groupId = $1
        RETURNING groupId, bannerMovieId, bannerPath`,
        [groupId, movieId, bannerPath]
    );
    return result.rows[0] ?? null;
};

// tallennetaan liittymispyyntö ja estetään päällekkäiset pyynnöt
export const insertGroupRequest = async (groupId, userId) => {
    const result = await pool.query(
        `INSERT INTO Group_requests (groupId, userId)
         VALUES ($1, $2)
         ON CONFLICT (groupId, userId) DO NOTHING
         RETURNING groupId, userId`,
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};

// haetaan ryhmän liittymispyynnöt ja käyttäjien nimimerkit
export const findGroupRequests = async (groupId) => {
    const result = await pool.query(
        `SELECT u.userId, u.nickname
         FROM Group_requests gr
         JOIN Users u ON u.userId = gr.userId
         WHERE gr.groupId = $1
         ORDER BY u.nickname`,
        [groupId]
    );
    return result.rows;
};

// poistetaan hylätty liittymispyyntö
export const deleteGroupRequest = async (groupId, userId) => {
    const result = await pool.query(
        `DELETE FROM Group_requests
         WHERE groupId = $1 AND userId = $2
         RETURNING groupId, userId`,
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};

// hyväksytään liittymispyyntö ja lisätään käyttäjä jäseneksi
export const acceptGroupRequest = async (groupId, userId) => {
    const result = await pool.query(
        `WITH accepted AS (
            DELETE FROM Group_requests
            WHERE groupId = $1 AND userId = $2
            RETURNING groupId, userId
         )
         INSERT INTO Group_members (groupId, userId, isAdmin)
         SELECT groupId, userId, FALSE FROM accepted
         RETURNING groupId, userId, isAdmin`,
        [groupId, userId]
    );
    return result.rows[0] ?? null;
};
