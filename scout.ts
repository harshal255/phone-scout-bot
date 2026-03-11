import Parser from 'rss-parser';
import { Telegraf } from 'telegraf';
import * as dotenv from 'dotenv';

dotenv.config();

const bot = new Telegraf(process.env.TELEGRAM_TOKEN as string);
const CHAT_ID = process.env.CHAT_ID as string;
const parser = new Parser({
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36',
  }
});

const seenArticles = new Set<string>();

const FEEDS = [
  'https://feeds.feedburner.com/gadgets360-latest', 
  'https://9to5google.com/feed/',                   
  'https://www.mysmartprice.com/gear/feed/'         
];

const EXCLUDE = ['printer', 'laptop', 'monitor', 'watch', 'headphone', 'tablet', 'software'];

async function runProfessionalScout() {
  console.log(`\n🕒 [${new Date().toLocaleTimeString()}] Starting strict sweep...`);

  for (const url of FEEDS) {
    try {
      const feed = await parser.parseURL(url);

      for (const item of feed.items) {
        const title = item.title || "";
        const link = item.link || "";
        
        if (seenArticles.has(link)) continue;

        const content = item.contentSnippet || "";
        const fullText = (title + " " + content).toLowerCase();

        const isJunk = EXCLUDE.some(word => fullText.includes(word));
        if (isJunk) continue;

        const mobileInTitle = ['phone', 'mobile', 'smartphone', '5g', 'realme', 'poco', 'samsung', 'vivo', 'oppo', 'redmi'].some(word => title.toLowerCase().includes(word));

        if (mobileInTitle) {
          const priceMatch = fullText.match(/(?:₹|rs\.?|inr)\s?(\d{1,2},?\d{3})/i);
          
          if (priceMatch) {
            const price = parseInt(priceMatch[1].replace(/,/g, ''));

            if (price >= 15000 && price <= 25000) {
              const msg = `🎯 **MOBILE MATCH** 🎯\n\n📱 ${title}\n💰 Price: ₹${price}\n\n🔗 [View Details](${link})`;
              
              await bot.telegram.sendMessage(CHAT_ID, msg, { parse_mode: 'Markdown' });
              seenArticles.add(link); 
              console.log(`✅ ALERT SENT: ${title}`);
            }
          }
        }
      }
    } catch (error: any) {
      console.error(`⚠️ Source skipped (${url}): ${error.message}`);
    }
  }
}

// 45-minute interval to stay safe
setInterval(runProfessionalScout, 45 * 60 * 1000);
runProfessionalScout();