import mysql from 'mysql2';

const sqlDB = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
}).promise();

import mongoose from 'mongoose'

export const connectDb=()=>{
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>console.log("mongoDb Connected"))
    .catch((err)=>console.error("error while connecting to DB",err))
}

export default sqlDB;