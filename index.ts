import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, EmbedBuilder } from 'discord.js';
const token=process.env.DISCORD_BOT_TOKEN;const clientId=process.env.DISCORD_CLIENT_ID;const guildId=process.env.DISCORD_GUILD_ID;const appUrl=process.env.NEXT_PUBLIC_APP_URL;const apiToken=process.env.VFG_BOT_API_TOKEN;
if(!token||!clientId||!guildId||!appUrl||!apiToken)throw new Error('Missing Discord bot environment variables. See .env.example.');
const commands=[new SlashCommandBuilder().setName('leaderboard').setDescription('Show the current VFG paid-AP leaderboard.'),new SlashCommandBuilder().setName('vfg-help').setDescription('Show VFG headquarters help and dashboard link.')].map(c=>c.toJSON());
const rest=new REST({version:'10'}).setToken(token);
await rest.put(Routes.applicationGuildCommands(clientId,guildId),{body:commands});
const client=new Client({intents:[GatewayIntentBits.Guilds]});
client.once('ready',()=>console.log(`VFG bot online as ${client.user?.tag}`));
client.on('interactionCreate',async interaction=>{
 if(!interaction.isChatInputCommand())return;
 if(interaction.commandName==='vfg-help'){await interaction.reply({content:`VFG Agency Headquarters: ${appUrl}\nUse the dashboard to submit production and review your account. Never post client personal or medical information in Discord.`,ephemeral:true});return;}
 if(interaction.commandName==='leaderboard'){
  await interaction.deferReply();try{const response=await fetch(`${appUrl}/api/bot/leaderboard`,{headers:{Authorization:`Bearer ${apiToken}`},cache:'no-store'});if(!response.ok)throw new Error('Report request failed');const result=await response.json() as {period:string;leaders:{agent_name:string|null;team_name:string|null;paid_ap:number}[]};
   const description=result.leaders.length?result.leaders.map((p,i)=>`**${i+1}. ${p.agent_name||'VFG Agent'}** · $${Number(p.paid_ap).toLocaleString()} AP\n${p.team_name||'Agency'}`).join('\n\n'):'No verified paid production has been recorded yet.';
   const embed=new EmbedBuilder().setColor(0xD4AF37).setTitle('VFG · Monthly Paid-AP Leaderboard').setDescription(description).setFooter({text:`Reporting period: ${result.period} · Verified aggregate figures`});await interaction.editReply({embeds:[embed]});
  }catch{await interaction.editReply('VFG leaderboard is temporarily unavailable.');}
 }
});
await client.login(token);
