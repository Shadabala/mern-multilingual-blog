import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

import Token from '../model/token.js';
import User from '../model/user.js';

dotenv.config();

export const singupUser = async (request, response) => {
    try {
        const { name, username, email, password } = request.body;

        if (!name || !username || !email || !password) {
            return response.status(400).json({
                msg: 'All fields are required'
            });
        }
        if (username.trim().length < 3) {
            return response.status(400).json({
                msg: 'Username must be at least 3 characters'
            });
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return response.status(400).json({
                msg: 'Please enter a valid email'
            });
        }

        if (password.length < 6) {
            return response.status(400).json({
                msg: 'Password must be at least 6 characters'
            });
        }

        const existingUser = await User.findOne({
            $or: [
                { username: username },
                { email: email }
            ]
        });

        if (existingUser) {
            return response.status(400).json({
                msg: 'Username or email already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(request.body.password, 10);

        const newUser = new User({
            username: request.body.username,
            name: request.body.name,
            email: request.body.email,
            password: hashedPassword
        });
        await newUser.save();

        return response.status(200).json({ msg: 'Signup successful' });
    } catch (error) {
        console.error('Signup error:', error.message);
        return response.status(500).json({
            msg: 'Error while signing up user',
            error: error.message
        });
    }
};


export const loginUser = async (request, response) => {
    const { username, email, password } = request.body;

    if ((!username && !email) || !password) {
        return response.status(400).json({
            msg: 'Username or email and password are required'
        });
    }

    const user = await User.findOne({
        $or: [
            { username: username },
            { email: username }
        ]
    });

    if (!user) {
        return response.status(400).json({ msg: 'User not found' });
    }

    try {
        const match = await bcrypt.compare(password, user.password);
        if (match) {
            const accessToken = jwt.sign(user.toJSON(), process.env.ACCESS_SECRET_KEY, { expiresIn: '15m' });
            const refreshToken = jwt.sign(user.toJSON(), process.env.REFRESH_SECRET_KEY);

            const newToken = new Token({ token: refreshToken });
            await newToken.save();

            response.status(200).json({ accessToken: accessToken, refreshToken: refreshToken, name: user.name, username: user.username });

        } else {
            response.status(400).json({ msg: 'Password does not match' });
        }
    } catch (error) {
        response.status(500).json({ msg: 'Error while logging in the user' });
    }
};

export const logoutUser = async (request, response) => {
    const token = request.body.token;
    await Token.deleteOne({ token: token });

    response.status(204).json({ msg: 'Logout successful' });
};
