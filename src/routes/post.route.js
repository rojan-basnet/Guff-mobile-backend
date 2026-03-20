import express from 'express'
import { Post } from '../models/Posts.js';
const router = express.Router();

router.post('/new-post', async (req, res) => {
    const { id } = req.user;
    const {title,images,video}=req.body;
    console.log(`new post from ${id}`);

    if(!id) return res.status(400).json({ sucess: false, message: "No id provided create new post"});

    try {
        const newPost= new Post({uploaderId:id,title:title, video:video,images:images});
        await newPost.save();
        res.status(200).json({ sucess: true, message: "New Post Made", data: newPost });
    } catch (e) {
        res.status(500).json({ sucess: false, message: "error while creating new post" });

    }
})

router.get('/get-posts', async (req, res) => {
    try {
        const posts = await Post.find().populate("uploaderId", "name profilePic")
        res.status(200).json({ sucess: true, message: "Posts fetched", data: posts });
    } catch (e) {
        res.status(500).json({ sucess: false, message: "error while fetching posts" });

    }
})

router.post('/like-post', async (req, res) => {
    const { postId } = req.body;
    const { id } = req.user;
    //console.log(postId, id)
    try {
        const thisPost = await Post.findById(postId)
        //const newReact = {reacterId: id,reactEmoji: '👍',}
        const isLiked = thisPost.reacts.some(ele => {
            return ele.reacterId.toString() === id.toString();
        })

        if (!isLiked) {
            await Post.findByIdAndUpdate(postId, {
                $push: { reacts: { reacterId: id, reactEmoji: "👍" } }
            })
            return res.status(200).json({ success: true, message: "liked post" });
        } else {
            await Post.findByIdAndUpdate(postId, { $pull: { reacts: { reacterId: id, } } });

            return res.status(200).json({ success: true, message: "like removed from  post" })
        }




    } catch (e) {
        console.log(e + "failed to like post");
        res.status(500).json({ success: false, message: "failed to like post" });
    }
})


router.post('/comment-post', async (req, res) => {
    const { postId, comment } = req.body;
    console.log({ postId, comment });
    const { id } = req.user;
    try {

        if (postId) {
            await Post.findByIdAndUpdate(postId, { $push: { comments: { commenterId: id, comment: comment } } });
            return res.status(200).json({ success: true, message: "Commented on post" });
        } else {
            return res.status(404).json({ success: false, message: "Post not found to cmt" });
        }


    } catch (e) {
        console.log(e + "failed to comment post");
        res.status(500).json({ success: false, message: "failed to Comment post" });
    }
})

router.get('/comment-get', async (req, res) => {
    const { postId } = req.query;
    const { id } = req.user;
    try {
        const thisPost = await Post.findById(postId).populate("comments.commenterId", "name profilePic");
        console.log(thisPost.comments)
        return res.status(200).json({ success: false, message: "fetched post cmts", data: thisPost });
    } catch (e) {
        console.log(e + "");
        return res.status(500).json({ success: false, message: "failed to get comments" });


    }
})



export default router;