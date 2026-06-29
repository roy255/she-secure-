require('dotenv').config();
const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const client = require('twilio')(accountSid, authToken);

async function stopAllCalls() {
  try {
    const calls = await client.calls.list({ status: 'in-progress', limit: 50 });
    console.log(`Found ${calls.length} in-progress calls.`);
    for (const call of calls) {
      await client.calls(call.sid).update({ status: 'completed' });
    }

    const ringingCalls = await client.calls.list({ status: 'ringing', limit: 50 });
    console.log(`Found ${ringingCalls.length} ringing calls.`);
    for (const call of ringingCalls) {
      await client.calls(call.sid).update({ status: 'canceled' });
    }

    const queuedCalls = await client.calls.list({ status: 'queued', limit: 50 });
    console.log(`Found ${queuedCalls.length} queued calls.`);
    for (const call of queuedCalls) {
      await client.calls(call.sid).update({ status: 'canceled' });
    }

    console.log('All calls stopped.');
  } catch (error) {
    console.error('Error stopping calls:', error.message);
  }
}

stopAllCalls();
