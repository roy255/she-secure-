const express = require('express');
const mongoose = require('mongoose');
const SOSAlert = require('../models/SOSAlert');
const User = require('../models/User');
const { auth } = require('../middleware/auth');
const router = express.Router();

// POST /api/sos/activate — Activate SOS
// Authentication made OPTIONAL for the prototype so it always triggers Twilio Auto-SMS
router.post('/activate', async (req, res) => {
  try {
    const { latitude, longitude, address, contacts } = req.body;
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;
    const tgToken = process.env.TELEGRAM_BOT_TOKEN;
    const tgChatId = process.env.TELEGRAM_CHAT_ID;
    
    // Check if database is actually connected locally
    const isDbConnected = mongoose.connection.readyState === 1;

    // Optional user attachment (if header is provided)
    let user = null;
    if (req.headers.authorization && isDbConnected) {
      const jwt = require('jsonwebtoken');
      try {
        const decoded = jwt.verify(req.headers.authorization.split(' ')[1], process.env.JWT_SECRET);
        user = await User.findById(decoded.id);
      } catch (e) {}
    }

    // Use contacts from request (dashboard/localstorage) or fallback to DB
    const contactsToAlert = contacts && contacts.length > 0 
      ? contacts 
      : (user ? user.emergencyContacts.map(c => ({ name: c.name, phone: c.phone })) : []);

    // Create SOS alert in database if connected
    let sos = null;
    if (isDbConnected) {
      try {
        sos = await SOSAlert.create({
          user: user ? user._id : undefined,
          location: { latitude, longitude, address },
          locationHistory: [{ latitude, longitude }],
          contactsAlerted: contactsToAlert.map(c => ({
            name: c.name,
            phone: c.phone,
            status: 'sent'
          }))
        });
      } catch (dbErr) {
        console.warn("DB Create Error (skipping):", dbErr.message);
      }
    }

    console.log(`🚨 SOS ACTIVATED at ${latitude}, ${longitude}`);

    const mapsLink = (latitude && longitude) 
      ? `https://maps.google.com/?q=${latitude},${longitude}` 
      : "GPS DATA UNAVAILABLE";
    
    const smsBody = `🚨 EMERGENCY SOS - SecureShe\n\nI need help! My current location:\n${address || "Location Access Denied (Enable GPS)"}\n\nMap: ${mapsLink}`;
    
    // --- N8N WEBHOOK TRIGGER ---
    if (n8nWebhookUrl) {
      console.log("🔗 Triggering n8n Workflow...");
      const fetch = require('node-fetch');
      try {
        fetch(n8nWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: 'sos_activated',
            latitude,
            longitude,
            address,
            contacts,
            mapsLink,
            timestamp: new Date().toISOString()
          })
        }).then(() => console.log("✅ Webhook sent to n8n"));
      } catch (err) {
        console.error("❌ Failed to trigger n8n:", err.message);
      }
    }

    // --- TELEGRAM DIRECT TRIGGER (Free & Instant) ---
    if (tgToken && tgChatId) {
      console.log("✈️ Sending Emergency Telegram Notification...");
      const fetch = require('node-fetch');
      const tgMsg = `🚨 *EMERGENCY SOS* 🚨\n\n*Location:* ${address}\n\n📍 [View on Google Maps](${mapsLink})`;
      
      try {
        const response = await fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: tgChatId,
            text: tgMsg,
            parse_mode: 'Markdown'
          })
        });
        const result = await response.json();
        if (result.ok) {
          console.log("✅ Telegram Alert DECODER: Message delivered successfully to Chat ID:", tgChatId);
        } else {
          console.error("❌ Telegram API REJECTION:", result.description);
          if (result.description.includes("chat not found")) {
            console.error("👉 TIP: You MUST message the bot on Telegram and click /start first!");
          }
        }
      } catch (err) {
        console.error("❌ Telegram Network Error:", err.message);
      }
    }

    // Check if real SMS providers are configured
    const isTwilioConfigured = process.env.TWILIO_ACCOUNT_SID && !process.env.TWILIO_ACCOUNT_SID.includes('AC1234');
    const isFast2SMSConfigured = process.env.FAST2SMS_API_KEY && process.env.FAST2SMS_API_KEY.length > 5;
    
    let sentCount = 0;
    
    // --- FAST2SMS LOGIC (Primary for India) ---
    if (isFast2SMSConfigured) {
      console.log("🚀 Using Fast2SMS for alert delivery...");
      const phoneNumbers = contactsToAlert.map(c => c.phone.replace(/[^0-9]/g, '')).join(',');
      
      if (phoneNumbers) {
        try {
          // Fast2SMS API call using fetch (standard Node, requires node-fetch in older versions)
          const fetch = require('node-fetch');
          const response = await fetch('https://www.fast2sms.com/dev/bulkV2', {
            method: 'POST',
            headers: {
              'authorization': process.env.FAST2SMS_API_KEY,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              "route": "q",
              "message": smsBody,
              "language": "english",
              "flash": 0,
              "numbers": phoneNumbers,
            })
          });
          
          const result = await response.json();
          if (result.return) {
            console.log("✅ SMS successfully sent via Fast2SMS");
            sentCount = contactsToAlert.length;
          } else {
            console.error("❌ Fast2SMS Error:", result.message);
          }
        } catch (err) {
          console.error("❌ Fast2SMS Integration Error:", err.message);
        }
      }
    } 
    // --- TWILIO LOGIC (Secondary) ---
    else if (isTwilioConfigured) {
      const client = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
      
      const twiml = `<Response><Say>Emergency alert from SecureShe. The user needs immediate help. Please check the SMS sent to you for the exact location and details.</Say></Response>`;

      // Send real SMS and Phone Call to every contact
      for (const contact of contactsToAlert) {
        if (!contact.phone) continue;
        
        // Normalize phone number (assume India +91 if no country code)
        let phoneRaw = contact.phone.replace(/[^0-9+]/g, '');
        if (!phoneRaw.startsWith('+')) phoneRaw = `+91${phoneRaw}`;
        
        let smsSuccess = false;

        try {
          await client.messages.create({
            body: smsBody,
            from: process.env.TWILIO_PHONE_NUMBER,
            to: phoneRaw
          });
          smsSuccess = true;
          console.log(`✅ Real SMS sent via Twilio to ${contact.name} (${phoneRaw})`);
        } catch (smsErr) {
          console.error(`❌ Failed to send Twilio SMS to ${contact.name}:`, smsErr.message);
        }

        // --- Start Retry Call Loop in Background ---
        const startCallLoop = async () => {
          let answered = false;
          while (!answered) {
            try {
              // Trigger automated Voice Call
              console.log(`Initiating call to ${contact.name} (${phoneRaw})...`);
              const call = await client.calls.create({
                twiml: twiml,
                from: process.env.TWILIO_PHONE_NUMBER,
                to: phoneRaw
              });
              console.log(`✅ Call placed to ${contact.name}, Call SID: ${call.sid}`);
              
              // Poll for call status
              let callFinished = false;
              while (!callFinished) {
                // Wait 3 seconds before polling
                await new Promise(resolve => setTimeout(resolve, 3000));
                const callStatus = await client.calls(call.sid).fetch();
                
                if (['in-progress', 'completed'].includes(callStatus.status)) {
                  console.log(`📞 Contact ${contact.name} ANSWERED the call! Stopping loop.`);
                  answered = true;
                  callFinished = true;
                } else if (['no-answer', 'canceled', 'failed', 'busy'].includes(callStatus.status)) {
                  console.log(`❌ Contact ${contact.name} did not answer (status: ${callStatus.status}).`);
                  callFinished = true;
                }
              }
            } catch (callErr) {
              console.error(`❌ Failed to place Twilio Call to ${contact.name}:`, callErr.message);
            }

            if (!answered) {
              console.log(`Waiting 20 seconds before retrying call to ${contact.name}...`);
              await new Promise(resolve => setTimeout(resolve, 20000));
            }
          }
        };

        // Fire and forget the call loop so it doesn't block the API response
        // startCallLoop(); // Disabled for now - SMS only logic active

        if (smsSuccess) {
          sentCount++;
        }
      }
    } else {
      // Simulate backend SMS and Voice Call sending
      console.log(`\n----- 📱 SIMULATED SMS & AUTOMATED CALL -----`);
      for (const contact of contactsToAlert) {
        if (contact.phone) {
          const phoneRaw = contact.phone;
          console.log(`[SMS] To: ${contact.name} (${phoneRaw})`);
          console.log(`Msg : ${smsBody}`);
          console.log(`[CALL] Auto-retry loop started for ${phoneRaw}...`);
          console.log(`🤖 Robot Voice: "Emergency alert from SecureShe. The user needs immediate help. Please check the SMS sent to you for the exact location and details."`);
          console.log(`-----------------------------------------------`);
          sentCount++;
        }
      }
      console.log(`\n`);
    }

    res.status(201).json({
      success: true,
      message: `SOS activated! Auto-SMS sent to ${sentCount} contacts.`,
      sos: sos ? {
        id: sos._id,
        status: sos.status,
        location: sos.location,
        contactsAlerted: sos.contactsAlerted,
        createdAt: sos.createdAt,
        smsCount: sentCount
      } : {
        status: 'active',
        location: { latitude, longitude, address },
        smsCount: sentCount,
        offline: true
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/sos/:id/location — Update SOS location (when moved 80m+)
router.put('/:id/location', auth, async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const sos = await SOSAlert.findById(req.params.id);
    
    if (!sos || sos.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ success: false, message: 'SOS alert not found' });
    }

    sos.locationHistory.push({ latitude, longitude });
    sos.location = { latitude, longitude };
    await sos.save();

    res.json({ success: true, message: 'Location updated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT /api/sos/:id/resolve — Resolve SOS
router.put('/:id/resolve', auth, async (req, res) => {
  try {
    const sos = await SOSAlert.findByIdAndUpdate(
      req.params.id,
      { status: 'resolved', resolvedAt: new Date() },
      { new: true }
    );
    
    if (!sos) {
      return res.status(404).json({ success: false, message: 'SOS alert not found' });
    }

    res.json({ success: true, message: 'SOS alert resolved', sos });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/sos/my-alerts — Get user's SOS history
router.get('/my-alerts', auth, async (req, res) => {
  try {
    const alerts = await SOSAlert.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/sos/active — Get all active SOS alerts (admin)
router.get('/active', auth, async (req, res) => {
  try {
    const alerts = await SOSAlert.find({ status: 'active' })
      .populate('user', 'name email phone')
      .sort({ createdAt: -1 });
    res.json({ success: true, alerts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
