import mongoose from 'mongoose';

const otpSchema =mongoose.Schema({
    userid:{type:String,required:true},
    code:{type:String,required:true},
    createdAt:{type:Date,default:Date.now, expires: 600}
})

export const Otp = mongoose.model('Otp', otpSchema);
