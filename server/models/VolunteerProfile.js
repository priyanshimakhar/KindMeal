import mongoose from 'mongoose';
const schema=new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true,unique:true},available:{type:Boolean,default:true},vehicleType:{type:String,enum:['Walking','Bicycle','Two-wheeler','Car','Other'],default:'Two-wheeler'},servicePincodes:[{type:String,match:/^\d{6}$/}],completedTasks:{type:Number,default:0}},{timestamps:true});
export default mongoose.models.VolunteerProfile||mongoose.model('VolunteerProfile',schema);
