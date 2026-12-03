import Notification from '../models/Notification.js';
export async function notify(user,title,message,link=''){if(user) await Notification.create({user,title,message,link});}
