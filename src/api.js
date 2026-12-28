import { db } from './config.js';
export async function rpc(fn,args){const {data,error}=await db.rpc(fn,args);if(error)throw error;return data}
