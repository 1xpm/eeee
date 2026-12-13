import {getApi,arr,field} from "./erlc.js";
const seen=new Set();
export function startPolling(bot){
 const channelId=process.env.LOG_CHANNEL_ID;
 if(!channelId){console.log("LOG_CHANNEL_ID missing; join/kill log posting disabled.");return;}
 let running=false;
 const poll=async()=>{
  if(running)return; running=true;
  try{
   const api=getApi(); if(!api)return;
   const [joins,kills]=await Promise.all([api.server.joinLogs(),api.server.killLogs()]);
   const channel=await bot.channels.fetch(channelId).catch(()=>null);
   if(!channel?.isTextBased())return;
   for(const [kind,list] of [["JOIN",arr(joins)],["KILL",arr(kills)]]){
    for(const item of list.slice(-20)){
     const key=kind+":"+JSON.stringify(item); if(seen.has(key))continue; seen.add(key);
     if(seen.size>800)seen.delete(seen.values().next().value);
     const message=kind==="JOIN"?`**Player joined** · ${field(item,"Player","Username","Name")}`:`**Kill log** · ${field(item,"Killer")} → ${field(item,"Victim")}`;
     await channel.send(message).catch(e=>console.error("LOG_SEND_FAILED",e.message));
    }
   }
  }catch(e){console.error("LOG_POLL_FAILED",e.message);}finally{running=false;}
 };
 poll(); setInterval(poll,Math.max(30,Number(process.env.POLL_INTERVAL_SECONDS||45))*1000);
}
