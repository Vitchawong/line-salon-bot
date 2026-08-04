require("dotenv").config();
const express = require("express");
const line = require("@line/bot-sdk");
const { handleMessage } = require("./bookingFlow");
const M = require("./messages");
const { businessName } = require("./businessConfig");

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

if (!config.channelAccessToken || !config.channelSecret) {
  console.error(
    "Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_CHANNEL_SECRET. Copy .env.example to .env and fill it in."
  );
  process.exit(1);
}

const client = new line.messagingApi.MessagingApiClient({
  channelAccessToken: config.channelAccessToken,
});

const app = express();

// line.middleware verifies the x-line-signature header against LINE_CHANNEL_SECRET
// and rejects anything that isn't really from LINE. Must run before any body
// parser touches this route.
app.post(
  "/webhook",
  line.middleware(config),
  async (req, res) => {
    try {
      await Promise.all((req.body.events || []).map(handleEvent));
      res.status(200).end();
    } catch (err) {
      console.error("Error handling webhook events:", err);
      // Still 200 so LINE doesn't retry-storm us for a bug on our side.
      res.status(200).end();
    }
  }
);

app.get("/", (_req, res) => {
  res.send(`${businessName} LINE bot is running.`);
});

async function handleEvent(event) {
  if (event.type === "follow") {
    return client.replyMessage({
      replyToken: event.replyToken,
      messages: [M.mainMenu()],
    });
  }

  if (event.type === "message" && event.message.type === "text") {
    const userId = event.source.userId;
    const result = handleMessage(userId, event.message.text);

    // handleMessage returns either a single message object, or
    // { reply, completedBooking } when a booking was just finalized.
    const outgoing = result.reply || result;
    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [outgoing],
    });

    if (result.completedBooking) {
      await notifyOwnerOfBooking(result.completedBooking);
    }
    return;
  }

  // Unhandled event types (stickers, images, postbacks, etc.) are ignored
  // for this demo — extend here as needed.
}

async function notifyOwnerOfBooking(booking) {
  const ownerId = process.env.OWNER_USER_ID;
  if (!ownerId) return;
  try {
    await client.pushMessage({
      to: ownerId,
      messages: [
        {
          type: "text",
          text:
            `📩 New booking via LINE bot\n` +
            `Service: ${booking.serviceLabel}\n` +
            `Time: ${booking.time}\n` +
            `Name: ${booking.name}`,
        },
      ],
    });
  } catch (err) {
    console.error("Failed to notify owner:", err);
  }
}

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`${businessName} LINE bot listening on port ${port}`);
});