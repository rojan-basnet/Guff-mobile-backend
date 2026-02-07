import { User } from '../models/User.js';
import express from 'express';
const router = express.Router();

router.post('/send', async (req, res) => {
    const senderId = req.user.id;
    const { receiverId } = req.body;
    
    console.log({senderId,receiverId})
    try { 
        const updatedUser = await User.findOneAndUpdate({ _id: senderId, "friends.friendId": { $ne: receiverId } }, {
            $push: {
                friends: {
                    friendId: receiverId,
                    requestType: "sent"
                }
            }
        }, { new: true });

        await User.findByIdAndUpdate(receiverId, {
            $push: {
                friends: {
                    friendId: senderId,
                    requestType: 'received'
                }
            }
        });

        return res.status(200).json({ sucess: true, message: "frnd req sent", data: updatedUser });
    } catch (e) {
        console.log(`error: ${e}`);
        res.status(500).json({ sucess: false, message: "error while sending frnd req" });
    }

});

router.put('/accept', async (req, res) => {
    const accepterId = req.user.id;
    const { senderId } = req.body;

    try {
        // update accepter's friend subdocument
        const updatedAccepter = await User.findOneAndUpdate(
            { _id: accepterId, "friends.friendId": senderId },
            { $set: { "friends.$.status": "accepted" } },
            { new: true }
        );

        if (!updatedAccepter) {
            return res.status(404).json({ success: false, message: "Friend request not found" });
        }

        //  update sender's friend subdocument
        await User.findOneAndUpdate(
            { _id: senderId, "friends.friendId": accepterId },
            { $set: { "friends.$.status": "accepted" } }
        );

        return res.status(200).json({
            success: true,
            message: "Friend request accepted",
            data: updatedAccepter
        });

    } catch (err) {
        console.log(`Error accepting friend request: ${err}`);
        res.status(500).json({ success: false, message: "Server error" });
    }


})


router.put('/cancel', async (req, res) => {
    const cancelerId = req.user.id;
    const { senderId } = req.body;


    try {

        const updatedUser = await User.findByIdAndUpdate(
            { _id: cancelerId },
            { $pull: { friends: { friendId: senderId } } },
            { new: true }
        );

        if (!updatedUser) {
            return res.status(404).json({ success: false, message: "Friend request not found" });
        }

        //  update sender's friend subdocument
        await User.findOneAndUpdate(
            { _id: senderId },
            { $pull: { friends: { friendId: cancelerId } } },
            { new: true },
        );

        return res.status(200).json({
            success: true,
            message: "Friend request canceled",
            data: updatedUser
        });

    } catch (err) {
        console.log(`Error cancelign friend request: ${err}`);
        res.status(500).json({ success: false, message: "Server error" });
    }

})
export default router;