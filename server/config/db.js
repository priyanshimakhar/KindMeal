import mongoose from 'mongoose';
let cached = globalThis.__kindmealMongo;
if (!cached) cached = globalThis.__kindmealMongo = {conn:null,promise:null};
export default async function connectDB(){
 if(mongoose.connection.readyState===1) return mongoose.connection;
 if(!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not configured. Add it to your environment.');
 if(!cached.promise) cached.promise=mongoose.connect(process.env.MONGODB_URI,{bufferCommands:false,serverSelectionTimeoutMS:10000}).then(m=>m);
 cached.conn=await cached.promise; return cached.conn.connection;
}
