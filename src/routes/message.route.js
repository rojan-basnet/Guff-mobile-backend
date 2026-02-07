import express from 'express'
import { User } from '../models/User.js'
import { Message } from '../models/Message.js'

const router = express.Router()

router.get('/get-messages', async (req, res) => {

    const { id } = req.user;
    const { friendId } = req.query;
    console.log({id,friendId});
    try {
        const messages = await Message.find({
            $or: [
                { sender_id: id, receiver_id: friendId },
                { sender_id: friendId, receiver_id: id }
            ]
        });
        //console.log(messages)
        res.status(200).json({ sucess: true, message: "fetched messages", data: messages })
    } catch (e) {
        console.log("error while getting messages: " + e);
        return res.status(500).json({ sucess: false, message: "error while getting messages" })
    }
})

export default router