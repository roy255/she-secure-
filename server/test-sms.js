const fetch = require('node-fetch');
require('dotenv').config();

const testSMS = async () => {
    const API_KEY = process.env.FAST2SMS_API_KEY;
    
    if (!API_KEY) {
        console.error("❌ Error: FAST2SMS_API_KEY is missing in .env file");
        return;
    }

    console.log("🚀 Testing Fast2SMS API Key...");
    
    try {
        const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
                'authorization': API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                "route": "q",
                "message": "SecureShe Test: SMS integration is working correctly. 🚨",
                "language": "english",
                "flash": 0,
                "numbers": "9940618035", // Testing with a sample number (replace with yours if needed)
            })
        });

        const result = await response.json();
        if (result.return) {
            console.log("✅ SUCCESS! The SMS API is working properly.");
            console.log("Response:", result);
        } else {
            console.error("❌ API ERROR:", result.message);
        }
    } catch (err) {
        console.error("❌ NETWORK ERROR:", err.message);
    }
};

testSMS();
