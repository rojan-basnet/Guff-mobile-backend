import express from 'express';
import { User } from '../models/User.js';
import { Otp } from '../models/Otp.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { verifyJWT } from '../middleware/verifyjwt.js'
import { RefreshTokenM } from '../models/RefreshToken.js';
const router = express.Router();

export async function generateTokens(payload) {
    // Generate Access Token
    const accessToken = jwt.sign(payload, process.env.JWT_A_SECRET, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRY || "7d",
    });

    // Generate Refresh Token

    const refreshToken = jwt.sign(payload, process.env.JWT_R_SECRET, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRY || "7d",
    });

    const updatedToken = await RefreshTokenM.findOneAndUpdate({ userid: payload.id }, { refreshToken: refreshToken }, { new: true });

    if (!updatedToken) {
        const newStoredToken = await RefreshTokenM.create({ rToken: refreshToken, userid: payload.id });
    }

    return { accessToken, refreshToken };
}

router.post("/login", async (req, res) => {
    try {
        const { userName: name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }
        const thisUser = await User.findOne({ email: email }).select({ name: 1, email: 1, password: 1 });

        if (thisUser) {
            const decoded = await bcrypt.compare(password, thisUser.password)
            if (decoded) {
                const { accessToken, refreshToken } = await generateTokens({ name: thisUser.name, email, id: thisUser._id.toString() });
                return res.status(200).json({ "success": true, "message": "valid credentials", "data": { thisUser, accessToken, refreshToken } });
            } else {
                return res.status(401).json({ "success": false, "message": "Invalid email or password" });
            }
        } else {
            return res.status(404).json({ "success": false, "message": "User not found" });
        }



    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Database error", error: err });
    }
});

router.post("/signup", async (req, res) => {
    try {
        const { userName, email, password } = req.body;

        if (!userName || !email || !password) {
            return res.status(400).json({ message: "All fields are required" });
        }

        const thisUser = await User.findOne({ email: email })
            .select({ name: 1, email: 1, password: 1, _id: 0 });

        if (thisUser) {
            return res.status(409).json({ success: false, message: "User already exists" });
        }

        const hashedPwd = await bcrypt.hash(password, 10);
        const newUser = await User.create({ name: userName, email, password: hashedPwd ,profilePic:"https://wdqritnogfbaoyeavtjz.supabase.co/storage/v1/object/public/default_pp/default_pp.jpg"});
        await handleSendCode(newUser);
        const { accessToken, refreshToken } = await generateTokens({ name: userName, email, id: newUser._id.toString() })


        res.status(200).json({ success: true, message: "new account created", data: { newUser, accessToken, refreshToken } });

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Database error", error: err });
    }
});


router.post("/refresh-token", (req, res) => {
    const { refreshToken } = req.body;
    try {
        if (!refreshToken) return res.status(401).json({ message: "Refresh token required" });
        const payload = jwt.verify(refreshToken, process.env.JWT_R_SECRET);
        console.log(payload);
        const newAccessToken = jwt.sign(
            { name: payload.name, email: payload.email, id: payload.id },
            process.env.JWT_A_SECRET,
            { expiresIn: "15m" }
        );

        res.status(200).json({ success: true, message: "new token created", accessToken: newAccessToken });

    } catch (e) {
        return res.status(403).json({
            message: "Invalid or expired refresh token"
        });
    }

})



async function handleSendCode(newUser) {
    try {
        const code = String(Math.floor(Math.random() * 1000000)).padStart(6, '0');
        const newOTP = await Otp.create({ userid: newUser._id, code: code })

        const res = await fetch('http://localhost:5678/webhook/01d83dfa-a5a1-4d01-a9a7-e54b023d32d8', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code: newOTP.code, email: newUser.email })
        })

        const data = await res.json();
        console.log({ data });
    } catch (error) {
        console.log(error);
        throw error;
    }
}

router.post("/unlock-acc", verifyJWT, async (req, res) => {
    console.log("tried to verify")


    try {

        const thisOTP = await Otp.findOne({ userid: req.user.id });
        if (req.body.code == thisOTP.code) {
            const thisUser = await User.findByIdAndUpdate(req.user.id, { isLocked: false });
            res.status(200).json({ success: true, message: "account verified" });
        } else {
            res.status(403).json({ success: false, message: "code verification failed" });
        }

    } catch (e) {
        res.status(500).json({ success: false, message: "account verify failed" });
        console.log("error while verifying account" + e);
    }
})
export default router;