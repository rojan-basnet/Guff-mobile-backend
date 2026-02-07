import express from 'express'
import { User } from '../models/User.js'

const router = express.Router()

router.get('/get-friends', async (req, res) => {
    console.log("fetching friends")

    const { id } = req.user
    try {
        const friends = await User.findById(id, { _id: 0, friends: 1 }).populate("friends.friendId", "name email profilePic");
        res.status(200).json({ sucess: true, message: "fetched friends", data: friends })
    } catch (e) {
        console.log("error while getting friends: " + e);
        return res.status(500).json({ sucess: false, message: "error while getting friends" })
    }
})

router.get('/get-users', async (req, res) => {
    console.log("fetching users")
    // no jwt verify yet
    //const { id } = req.user
    try {
        const users = await User.find({}, { name: 1, profilePic: 1 });
        res.status(200).json({ sucess: true, message: "fetched friends", users: users })
    } catch (e) {
        console.log("error while getting users: " + e);
        return res.status(500).json({ sucess: false, message: "error while getting users" })
    }
})

//for received reqests only
router.get('/get-requests', async (req, res) => {
    console.log("fetching requests")

    const { id } = req.user
    try {
        const user = await User.findById(id);
        let requests=[];
        user.friends.forEach(frnd=>{
            if(frnd.status==="pending" && frnd.requestType==="received"){
                requests.push(frnd);
            }
        })
        res.status(200).json({ sucess: true, message: "fetched requests", requests: requests })
    } catch (e) {
        console.log("error while getting requests: " + e);
        return res.status(500).json({ sucess: false, message: "error while getting requests" })
    }

});

export default router