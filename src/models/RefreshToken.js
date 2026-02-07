import mongoose  from "mongoose";

const refreshTokenSchema=new mongoose.Schema({
    rToken:{type:String,required:true},
    userid:{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true}
})

export const RefreshTokenM=mongoose.model("R_Token",refreshTokenSchema);