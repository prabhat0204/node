// Import Express.js
const express = require('express');

// Create an Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Set port and verify token
const port = process.env.PORT || 3000;
const verifyToken = process.env.VERIFY_TOKEN || 'tttt-aaaa-bbbb-cccc';

if (!process.env.VERIFY_TOKEN) {
  console.warn('VERIFY_TOKEN environment variable not set. Using fallback token "tttt-aaaa-bbbb-cccc".');
}
console.log('VERIFY_TOKEN:', verifyToken);

// Route for GET requests
app.get('/', (req, res) => {
  //console.log('WEBHOOK VERIFIED111');
  //console.log('req.query:', req.query);

  const { 'hub.mode': mode, 'hub.challenge': challenge, 'hub.verify_token': token } = req.query;

  if (mode === 'subscribe' && token === verifyToken) {
    console.log('WEBHOOK VERIFIED');
    res.status(200).send(challenge);
  } else {
    res.status(403).end();
  }
});

// Route for POST requests
app.post('/', (req, res) => {
  //console.log('===========================');
  //console.log('req.body:', JSON.stringify(req.body.entry[0].changes[0]));
  
  const timestamp = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  
  const value = req.body.value ||
                  req.body.entry?.[0]?.changes?.[0]?.value;

    // Incoming customer message
    if (value?.messages) {
        const msg = value.messages[0];
        /*console.log("===== CUSTOMER MESSAGE =====");

        const msg = value.messages[0];
        console.log(`Webhook received: ${timestamp}`);
        console.log("Name :", value.contacts[0].profile?.name);
        console.log("Phone:", msg.from);
        console.log("Message:", msg.text?.body);*/
        console.log("===== CUSTOMER MESSAGE =====", `Webhook received: ${timestamp}`, "Name:", value.contacts[0].profile?.name, "Phone:", msg.from, "Message:", msg.text?.body);

    }

    // Status update
    if (value?.statuses) {

        //console.log("===== STATUS UPDATE =====");

        const status = value.statuses[0];
        //console.log(`Webhook received: ${timestamp}`);
        //console.log("Phone :", status.recipient_id);
        //console.log("Status:", status.status);

        console.log("===== STATUS UPDATE =====", "Phone:", status.recipient_id, "Status:", status.status);

        // if (status.pricing) {
        //     console.log("Category :", status.pricing.category);
        //     console.log("Billable :", status.pricing.billable);
        // }

        if (status.errors) {
            //console.log("Errors:", JSON.stringify(status.errors, null, 2));
            if (status.errors?.length) {
                status.errors.forEach((err, index) => {
                    //console.log(`\nError ${index + 1}`);
                    //console.log("--------------------------------");
                    //console.log("Code           :", err.code);
                    //console.log("Title          :", err.title);
                    //console.log("Message        :", err.message);
                    //console.log("Details        :", err.error_data?.details || "N/A");
                });
            }
        }
    }

    //res.sendStatus(200);
  //const timestamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
  //console.log(`\n\nWebhook received ${timestamp}\n`);
  //console.log(JSON.stringify(req.body, null, 2));
  res.status(200).end();
});

// Start the server
app.listen(port, () => {
  console.log(`\nListening on port ${port}\n`);
});