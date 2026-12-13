import "dotenv/config";
import express from "express";
import {Client,GatewayIntentBits,REST,Routes,Events} from "discord.js";
import {commands,runCommand,runButton} from "./commands.js";
import {getApi} from "./erlc.js";
import {startPolling} from "./poller.js";
const required=["DISCORD_TOKEN","CLIENT_ID","GUILD_ID"];
const missing=required.filter(k=>!process.env[k]?.trim());
if(missing.length){console.error("Missing Railway variables:",missing.join(", "));process.exit(1);}
const bot=new Client({intents:[GatewayIntentBits.Guilds]});
const app=express();
app.get("/",(_,res)=>res.status(200).send("LARPO bot online"));
app.get("/healthz",(_,res)=>res.status(200).json({ok:true,discord:bot.isReady()}));
app.listen(Number(process.env.PORT||3000),"0.0.0.0",()=>console.log("Health server started"));
async function register(){
 const rest=new REST({version:"10"}).setToken(process.env.DISCORD_TOKEN);
 await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID,process.env.GUILD_ID),{body:commands});
 console.log(`SLASH_COMMANDS_REGISTERED count=${commands.length} guild=${process.env.GUILD_ID}`);
}
bot.once(Events.ClientReady,async ready=>{
 console.log(`DISCORD_READY ${ready.user.tag}`);
 try{await register();}catch(e){console.error("SLASH_COMMAND_REGISTRATION_FAILED",e?.rawError||e.message||e);}
 if(!getApi())console.warn("ERLC_SERVER_KEY missing; ER:LC lookups disabled.");
 else startPolling(bot);
});
bot.on(Events.InteractionCreate,async i=>{
 try{if(i.isChatInputCommand())await runCommand(i,bot);else if(i.isButton())await runButton(i);}
 catch(e){console.error("INTERACTION_FAILED",e);const p={content:"Command failed. Check Railway logs.",ephemeral:true};if(i.deferred||i.replied)await i.followUp(p).catch(()=>{});else await i.reply(p).catch(()=>{});}
});
process.on("unhandledRejection",e=>console.error("UNHANDLED_REJECTION",e));
await bot.login(process.env.DISCORD_TOKEN);
