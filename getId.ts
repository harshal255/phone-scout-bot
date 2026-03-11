import { Telegraf } from 'telegraf';

// Use the token you got from BotFather
const bot = new Telegraf('8722087433:AAHO0-iARi0TDoZJnknSVcbsbXnwB5xLrmY');

console.log("🕵️ Live Scout waiting for your message...");
console.log("Go to Telegram and send any message to your bot now.");

bot.on('message', (ctx) => {
  console.log("\n✨ FOUND IT!");
  console.log(`✅ YOUR CHAT_ID IS: ${ctx.chat.id}`);
  console.log("\nCopy this number into your .env file as CHAT_ID.");
  process.exit(0); // This stops the script automatically once found
});

bot.launch();