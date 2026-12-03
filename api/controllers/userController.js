import {
    findAllUsers,
    findUserByEmail,
    findUserById,
    insertUser,
    deleteUserById,
    updateUserEmail,
    updateUserNickname,
    updateUserPassword
} from "../models/userModel.js";
import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'

// GET /GetAllUsers 
export const getAllUsers = async (req, res) => {
    try {
        const users = await findAllUsers();
        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
// POST /CreateUser body: { nickname, email, password }
export const createUser = async (req, res) => {
    const { nickname, email, password } = req.body;

    if (!nickname || !email || !password) {
        return res.status(400).json({ error: 'Nickname, email, and password are required' });
    }

    if (password.length <8) {
        return res.status(400).json({
            error: 'Salasanan tulee olla vähintään 8 merkkiä pitkä'
        });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await insertUser(
            nickname,
            email,
            hashedPassword
        );
        res.status(201).json(user);
    } catch (error) {
        // 23505 = unique_violation (nickname tai email jo käytössä)
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Nickname or email already in use' });
        }
        console.error('Error creating user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
// GET /GetUserByEmail body: { email }
export const getUserByEmail = async (req, res) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const user = await findUserByEmail(email);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        const { passwordhash, ...safeUser } = user;
        res.status(200).json(safeUser);
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};
// GET /GetUserById/:userId
export const getUserById = async (req, res) => {
    const { userId } = req.params;

    try {
        const user = await findUserById(userId);
        if(!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        const { passwordhash, ...safeUser } = user;
        res.status(200).json(safeUser);
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// POST /LoginUser body: { email, password }
export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({
            error: 'Sähköposti ja salasana ovat pakollisia.'
        });
    }

    try {
        const user = await findUserByEmail(email);

        if (!user) {
            return res.status(401).json({
                error: 'Virheellinen sähköposti tai salasana.'
            });
        }

        const match = await bcrypt.compare(
            password,
            user.passwordhash
        );

        if (!match) {
            return res.status(401).json({
                error: 'Virheellinen sähköposti tai salasana.'
            });
        }

        //Luodaan kirjautuneelle käyttäjälle JWT-token.
        const token = jwt.sign(
            {
                userid: user.userid,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '7d'
            }
        );

        //Tallennetaan JWT-token httpOnly-cookieen.
        //Selain lähettää cookien automaattisesti tulevissa pyynnöissä.
        res.cookie('token', token, {
            httpOnly: true,
            sameSite: 'lax',
            secure: false, // Aseta true tuotannossa
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 pv
        });

        res.status(200).json({
            success: true,
            userid: user.userid,
            nickname: user.nickname,
            email: user.email
        });

    } catch (error) {
        console.error('Login error:', error);

        res.status(500).json({
            error: 'Palvelinvirhe'
        });
    }
};

//Poistetaan JWT-cookie uloskirjautumisen yhteydessä.
export const logoutUser = async (req, res) => {
    res.clearCookie('token');

    res.status(200).json({
        success: true,
        message: 'Uloskirjautuminen onnistui.'
    });
}

// GET /Me (auth) palauttaa kirjautuneen käyttäjän tiedot
export const getMe = async (req, res) => {
    try {
        const user = await findUserById(req.user.userid);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.status(200).json({
            success: true,
            user: {
                userid: user.userid,
                nickname: user.nickname,
                email: user.email
            }
        });
    } catch (error) {
        console.error('Error fetching current user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// Varmistetaan, että kirjautunut käyttäjä muokkaa vain omia tietojaan.
const ensureSelf = (req, res) => {
    if (String(req.user.userid) !== String(req.params.userId)) {
        res.status(403).json({ error: 'You can only modify your own account' });
        return false;
    }
    return true;
};

const authenticateUser = async (userId, password, res) => {
    if (!password) {
        res.status(400).json({ error: 'Password is required' });
        return null;
    }
    const user = await findUserById(userId);
    if (!user) {
        res.status(404).json({ error: 'User not found' });
        return null;
    }
    const match = await bcrypt.compare(password, user.passwordhash);
    if (!match) {
        res.status(401).json({ error: 'Incorrect password' });
        return null;
    }
    return user;
};

// DELETE /DeleteUser/:userId   body: { password }
export const deleteUser = async (req, res) => {
    if (!ensureSelf(req, res)) return;
    const { userId } = req.params;
    const { password } = req.body;

    try {
        const user = await authenticateUser(userId, password, res);
        if (!user) return;

        await deleteUserById(userId);
        res.status(200).json({ success: true, message: 'User deleted' });
    } catch (error) {
        console.error('Error deleting user:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// PUT /UpdateEmail/:userId   body: { email, password }
export const updateEmail = async (req, res) => {
    if (!ensureSelf(req, res)) return;
    const { userId } = req.params;
    const { email, password } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'New email is required' });
    }

    try {
        const user = await authenticateUser(userId, password, res);
        if (!user) return;

        const updated = await updateUserEmail(userId, email);
        res.status(200).json(updated);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email already in use' });
        }
        console.error('Error updating email:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// PUT /UpdateNickname/:userId   body: { nickname }
export const updateNickname = async (req, res) => {
    if (!ensureSelf(req, res)) return;
    const { userId } = req.params;
    const { nickname } = req.body;

    if (!nickname) {
        return res.status(400).json({ error: 'New nickname is required' });
    }

    try {
        const updated = await updateUserNickname(userId, nickname);
        if (!updated) {
            return res.status(404).json({ error: 'User not found' });
        }
        res.status(200).json(updated);
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Nickname already in use' });
        }
        console.error('Error updating nickname:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};

// PUT /UpdatePassword/:userId   body: { password, newPassword }
export const updatePassword = async (req, res) => {
    if (!ensureSelf(req, res)) return;
    const { userId } = req.params;
    const { password, newPassword } = req.body;

    if (!newPassword) {
        return res.status(400).json({ error: 'New password is required' });
    }

    if (newPassword.length <8) {
        return res.status(400).json({
            error: 'Salasanan tulee olla vähintään 8 merkkiä pitkä.'
        });
    }

    try {
        const user = await authenticateUser(userId, password, res);
        if (!user) return;

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await updateUserPassword(userId, hashedPassword);
        res.status(200).json({ success: true, message: 'Password updated' });
    } catch (error) {
        console.error('Error updating password:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};