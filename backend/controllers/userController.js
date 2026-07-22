import User from "../models/userModel.js";
import validator from "validator"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

const JWT_SECRET = "TheTOken"
const TOKEN_EXPIRED = "24h"



const createToken = (userId) => {
    return jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: TOKEN_EXPIRED })
}

//Register a user

export async function registerUser(req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "All fields are req" })
    if (!validator.isEmail(email)) return res.status(400).json({ success: false, message: "Invalid Email" })
    if (password.length < 8) return res.status(400).json({ success: false, message: "Password must be atleast 8 characters" })


    try {
        if (await User.findOne({ email })) return res.status(400).json({ success: false, message: "User already registered" })

        const hashed = await bcrypt.hash(password,10)
        const user = await User.create({ name, email, password: hashed })
        const token = createToken(user._id)
        res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: "Server Error" })
    }

}



export async function loginUser(req, res) {
    const { email, password } = req.body

    if (!email || !password) {
        return res.status(400).json({ success: false, message: "Both email and password are required" })
    }

    try {
        const user = await User.findOne({ email })

        if (!user) return res.status(401).json({ success: false, message: "Invalid Email or Password" })

        const match = await bcrypt.compare(password, user.password)

        if (!match) {
            return res.status(401).json({ success: false, message: "Invalid Email or Password" })
        }

        const token = createToken(user._id)

        return res.status(201).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: "Server Error" })
    }
}


// TO get user details


export async function getCurrentUser(req, res) {
    try {
        const user = await User.findById(req.user.id).select("name email");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

// TO update user profile


export async function updateProfile(req, res) {
    const { name, email } = req.body
    if (!name || !email || !validator.isEmail(email)) {
        return res.status(400).json({
            success: false,
            message: "Valid Email and Name are required"
        })
    }

    try {
        const exists = await User.findOne({ email, id: { $ne: req.user.id } })

        if (exists) return res.status(409).json({ success: false, message: "Email already Present" })

        const user = await User.findByIdAndUpdate(req.user.id, { name, email }, { new: true, runValidators: true, select: "name email" })
        res.json({
            success: true,
            user,
        })
    } catch (error) {
        console.error(error)
        res.status(500).json({ success: false, message: "Server Error" })
    }
}


// to Change the user Password


export async function updatePassword(req, res) {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword || newPassword.length < 8) {
        return res.status(400).json({ success: false, message: "Password invalid or too short" })
    }

    try {
        const user = await User.findById(req.user.id).select("password")
        if (!user) return res.status(404).json({ success: false, message: "User not found" })

        const match = await bcrypt.compare(currentPassword, user.password)

        if (!match) return res.status(401).json({ success: false, message: "Current Password is Incorrect" })

        user.password = await bcrypt.hash(newPassword, 10)
        await user.save();

        res.status(202).json({
            success: true,
            message: "password changed"
        })
    } catch (error) {

        console.error(error)
        res.status(500).json({ success: false, message: "Server Error" })
    }
}