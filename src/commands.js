import {SlashCommandBuilder,EmbedBuilder,ActionRowBuilder,ButtonBuilder,ButtonStyle,PermissionFlagsBits} from "discord.js";
import {snapshot,arr,field} from "./erlc.js";
export const commands=[
 new SlashCommandBuilder().setName("ping").setDescription("Check bot latency."),
 new SlashCommandBuilder().setName("server").setDescription("Show ER:LC server status."),
 new SlashCommandBuilder().setName("players").setDescription("List current players."),
 new SlashCommandBuilder().setName("queue").setDescription("Show the queue."),
 new SlashCommandBuilder().setName("staff-online").setDescription("List online ER:LC staff."),
 new SlashCommandBuilder().setName("vehicles").setDescription("List spawned vehicles."),
 new SlashCommandBuilder().setName("plate").setDescription("Search spawned vehicles by plate.").addStringOption(o=>o.setName("plate").setDescription("Plate text").setRequired(true)),
 new SlashCommandBuilder().setName("duty").setDescription("Manage your duty timer.").addSubcommand(s=>s.setName("on").setDescription("Start duty.")).addSubcommand(s=>s.setName("off").setDescription("End duty.")),
 new SlashCommandBuilder().setName("quota").setDescription("Show duty time since last restart."),
 new SlashCommandBuilder().setName("ssu").setDescription("Post an SSU vote.").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
 new SlashCommandBuilder().setName("ticket-panel").setDescription("Post the support panel.").setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
].map(x=>x.toJSON());
const starts=new Map(), totals=new Map();
const duration=ms=>`${Math.floor(ms/3600000)}h ${Math.floor(ms/60000)%60}m`;
const playerName=x=>field(x,"Player","Name","Username");
export async function runCommand(i,client){
 const n=i.commandName;
 if(n==="ping") return i.reply({content:`Pong · ${client.ws.ping} ms`,ephemeral:true});
 if(["server","players","queue","staff-online","vehicles","plate"].includes(n)){
  await i.deferReply();
  try{
   const s=await snapshot(), players=arr(s.Players), queue=arr(s.Queue), staff=arr(s.Staff), vehicles=arr(s.Vehicles);
   if(n==="server") return i.editReply({embeds:[new EmbedBuilder().setColor(0x5865F2).setTitle(field(s,"Name","ServerName")).addFields(
    {name:"Players",value:`${field(s,"CurrentPlayers")}/${field(s,"MaxPlayers")}`,inline:true},
    {name:"Queue",value:String(queue.length),inline:true},{name:"Join key",value:field(s,"JoinKey"),inline:true}).setTimestamp()]});
   if(n==="players") return i.editReply({content:players.length?`**Players (${players.length})**\n${players.slice(0,40).map((p,j)=>`${j+1}. ${playerName(p)}`).join("\n")}`:"No players returned by the API."});
   if(n==="queue") return i.editReply({content:queue.length?`**Queue (${queue.length})**\n${queue.slice(0,40).map((p,j)=>`${j+1}. ${typeof p==="string"?p:playerName(p)}`).join("\n")}`:"Queue is empty."});
   if(n==="staff-online") return i.editReply({content:staff.length?`**Staff (${staff.length})**\n${staff.slice(0,40).map((p,j)=>`${j+1}. ${playerName(p)} — ${field(p,"Permission","Rank")}`).join("\n")}`:"No staff list returned."});
   if(n==="vehicles") return i.editReply({content:vehicles.length?`**Vehicles (${vehicles.length})**\n${vehicles.slice(0,30).map((v,j)=>`${j+1}. ${field(v,"Name","Vehicle")} — ${field(v,"Owner")}`).join("\n")}`:"No vehicles returned."});
   const term=i.options.getString("plate",true).toLowerCase(), found=vehicles.filter(v=>JSON.stringify(v).toLowerCase().includes(term));
   return i.editReply({content:found.length?found.slice(0,20).map(v=>`\`${field(v,"Plate","LicensePlate")}\` — ${field(v,"Name","Vehicle")} — ${field(v,"Owner")}`).join("\n"):"No matching vehicle found."});
  }catch(e){console.error("ERLC_LOOKUP_FAILED",e);return i.editReply({content:`ER:LC API error: ${e.message}`});}
 }
 if(n==="duty"){
  const id=i.user.id;
  if(i.options.getSubcommand()==="on"){
   if(starts.has(id)) return i.reply({content:"Your duty timer is already running.",ephemeral:true});
   starts.set(id,Date.now()); return i.reply({content:"Duty timer started.",ephemeral:true});
  }
  if(!starts.has(id)) return i.reply({content:"You have no active duty timer.",ephemeral:true});
  const ms=Date.now()-starts.get(id); starts.delete(id); totals.set(id,(totals.get(id)||0)+ms);
  return i.reply({content:`Duty ended. This shift: **${duration(ms)}**.`,ephemeral:true});
 }
 if(n==="quota"){
  const id=i.user.id, ms=(totals.get(id)||0)+(starts.has(id)?Date.now()-starts.get(id):0);
  return i.reply({content:`Recorded duty since bot restart: **${duration(ms)}**.`,ephemeral:true});
 }
 if(n==="ssu"){
  const row=new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId("ssu_yes").setLabel("I would join").setStyle(ButtonStyle.Success),new ButtonBuilder().setCustomId("ssu_no").setLabel("Not now").setStyle(ButtonStyle.Secondary));
  return i.reply({content:"**Server Start-Up Vote**\nWould you join if the server started now?",components:[row]});
 }
 
 if (n === "ticket-panel") {
  const embed = new EmbedBuilder()
    .setColor(0xADD8E6)
    .setTitle("LARPO | Support Centre")
    .setDescription(
      "Welcome to the **LARPO Support Centre**.\n\n" +
      "Our team is here to assist you. Please select the department that best matches your enquiry. " +
      "Providing accurate information will help us direct your request to the right team.\n\n" +
      "🛟 **GENERAL SUPPORT**\n" +
      "For general questions, technical difficulties, player assistance, or help regarding the server.\n\n" +
      "⚖️ **INTERNAL AFFAIRS**\n" +
      "For confidential staff reports, misconduct concerns, or complaints involving members of staff.\n\n" +
      "🤝 **PARTNERSHIPS**\n" +
      "For partnership enquiries, alliance proposals, and community collaboration opportunities.\n\n" +
      "🏛️ **MANAGEMENT SUPPORT**\n" +
      "For administrative concerns, escalated matters, or enquiries that require management attention.\n\n" +
      "━━━━━━━━━━━━━━━━━━━━\n" +
      "*Please select the appropriate category below to proceed.*"
    )
    .setFooter({ text: "LARPO • Official Support Department" })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_general")
      .setLabel("General Support")
      .setEmoji("🛟")
      .setStyle(ButtonStyle.Primary),

    new ButtonBuilder()
      .setCustomId("ticket_ia")
      .setLabel("Internal Affairs")
      .setEmoji("⚖️")
      .setStyle(ButtonStyle.Secondary)
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("ticket_partnership")
      .setLabel("Partnerships")
      .setEmoji("🤝")
      .setStyle(ButtonStyle.Success),

    new ButtonBuilder()
      .setCustomId("ticket_management")
      .setLabel("Management Support")
      .setEmoji("🏛️")
      .setStyle(ButtonStyle.Secondary)
  );

  return i.reply({
    embeds: [embed],
    components: [row1, row2]
  });
}
export async function runButton(i){
 if(i.customId==="ssu_yes"||i.customId==="ssu_no") return i.reply({content:i.customId==="ssu_yes"?"Vote recorded: I would join.":"Vote recorded: Not now.",ephemeral:true});
 if(i.customId==="ticket_create") return i.reply({content:"Ticket channel creation is not implemented in this starter yet.",ephemeral:true});
}
