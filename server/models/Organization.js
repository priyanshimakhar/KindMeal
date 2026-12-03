import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},name:{type:String,required:true},type:{type:String,enum:['restaurant','ngo'],required:true},registrationNumber:String,verificationStatus:{type:String,enum:['pending','verified','rejected'],default:'pending'},verifiedAt:Date},{timestamps:true});
export default mongoose.models.Organization||mongoose.model('Organization',schema);
