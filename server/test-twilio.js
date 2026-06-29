const twilio = require('twilio');
require('dotenv').config();

const testTwilio = async () => {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN ? process.env.TWILIO_AUTH_TOKEN.replace(/,$/, '') : null;
    const from = process.env.TWILIO_PHONE_NUMBER;
    
    if (!sid || !token || !from) {
        console.error("❌ Error: Twilio credentials missing in .env file");
        console.log("SID:", sid ? "✅ Found" : "❌ Missing");
        console.log("Token:", token ? "✅ Found" : "❌ Missing");
        console.log("From:", from ? "✅ Found" : "❌ Missing");
        return;
    }

    console.log("🚀 Testing Twilio Integration...");
    console.log(`📡 Using Account SID: ${sid}`);
    console.log(`📡 Using From Number: ${from}`);

    try {
        const client = twilio(sid, token);
        
        // Test SMS
        console.log("\n💬 Sending Test SMS...");
        const message = await client.messages.create({
            body: "SecureShe Test: Twilio SMS integration is working! 🚨",
            from: from,
            to: "+919940618035" // Using the same test number from your Fast2SMS test
        });
        
        console.log(`✅ SMS SENT! Status: ${message.status}, SID: ${message.sid}`);
        
    } catch (err) {
        console.error("❌ TWILIO ERROR:", err.message);
        if (err.message.includes("Authenticate")) {
            console.log("💡 TIP: Your Auth Token might be incorrect or has an extra character (check the comma in your .env).");
        }
    }
};

testTwilio();
