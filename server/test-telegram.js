const https = require('https');
require('dotenv').config();

const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;

if (!token || !chatId) {
    console.error("❌ MISSING CONFIG: Make sure TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID are in your .env");
    process.exit(1);
}

const message = "🏠 SecureShe Debug: If you see this message, your bot is working perfectly! 🛡️";
const url = `https://api.telegram.org/bot${token}/sendMessage?chat_id=${chatId}&text=${encodeURIComponent(message)}`;

console.log("🚀 Testing Telegram Bot Connection...");
console.log(`📡 Sending to Chat ID: ${chatId}`);

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        const result = JSON.parse(data);
        if (result.ok) {
            console.log("✅ SUCCESS! Check your Telegram app now.");
        } else {
            console.error("❌ TELEGRAM REJECTED THE MESSAGE:");
            console.error("Reason:", result.description);
            console.log("\n💡 FIX TIPS:");
            if (result.description.includes("chat not found")) {
                console.log("1. Open Telegram.");
                console.log("2. Search for your bot name.");
                console.log("3. Click the 'START' button at the bottom.");
            }
        }
    });
}).on("error", (err) => {
    console.error("❌ NETWORK ERROR: Could not reach Telegram servers.", err.message);
});
