import express from 'express';
import http from 'http';
import { Server } from "socket.io";
import postRouter from './routes/post.route.js'
import { connectDb } from './config/db.js';
import { verifyJWT } from './middleware/verifyjwt.js';

import { Message } from './models/Message.js';
import jwt from "jsonwebtoken";

//Routes
import frndReqRouter from './routes/friendReq.route.js';
import authRouter from './routes/auth.route.js';
import messageRouter from './routes/message.route.js';
import frndRouter from './routes/friend.route.js';
import userRouter from './routes/user.route.js'

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // tighten this in production
    methods: ["GET", "POST"]
  }
})
app.use(express.json());
const PORT = Number(process.env.PORT) || 5000;

app.get("/", (req, res) => {
  res.send("Api is running nigga");
});

app.use("/api/auth", authRouter);
app.use("/api/friend-req", verifyJWT, frndReqRouter);
app.use("/api", verifyJWT, postRouter);
app.use("/api", verifyJWT, frndRouter) 
app.use("/api", verifyJWT, messageRouter);
app.use("/api", verifyJWT, userRouter);



io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token;
    console.log(token)
    if (!token) {
      console.log('No token');
      return next(new Error('No token'));
    }

    const decoded = jwt.verify(token, process.env.JWT_A_SECRET);
    socket.user = decoded;

    next();
  } catch (err) {
     console.log('invalid token');
    next(new Error('Invalid token'));
  }
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on('join_room', ({ friendId }) => {
    const room = [socket.user.id, friendId].sort().join("_");
    socket.join(room);
    console.log(`User ${socket.user.id} joined room ${room}`);
  });

  socket.on('send_message', async (data) => {
    const { message, receiver_id } = data;

    console.log('Message:', message);
    console.log('To:', receiver_id);

    // 1️⃣ Save message to DB
    const newMessage = await Message.create({
      sender_id: socket.user.id,
      receiver_id,
      message,
    });

    // 2️⃣ Emit to receiver
    io.to(receiver_id).emit('receive_message', newMessage);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  connectDb();
  console.log(`Server listening on port ${PORT}`);
});
