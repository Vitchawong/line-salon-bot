// One-time setup script: creates the persistent bottom menu ("rich menu")
// shown to every user, uploads its image, and sets it as the default.
//
// Run this once after your bot server is deployed (or even while it's just
// running locally — rich menus live on LINE's side, independent of your
// server's uptime):
//
//   node src/setupRichMenu.js
//
// Re-run it any time you change assets/rich-menu.png or the button layout
// below — it will replace the existing default rich menu with a new one.

require("dotenv").config();
const fs = require("fs");
const path = require("path");
const line = require("@line/bot-sdk");

const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
};

if (!config.channelAccessToken) {
  console.error("Missing LINE_CHANNEL_ACCESS_TOKEN in .env");
  process.exit(1);
}

const client = new line.messagingApi.MessagingApiClient(config);
const blobClient = new line.messagingApi.MessagingApiBlobClient(config);

// Must match the layout baked into assets/rich-menu.png (4 equal columns).
// chatBarText is the label shown on the collapsed menu bar (max 14 chars).
const richMenuRequest = {
  size: { width: 2500, height: 843 },
  selected: true,
  name: "Salon main menu",
  chatBarText: "Menu",
  areas: [
    {
      bounds: { x: 0, y: 0, width: 625, height: 843 },
      action: { type: "message", text: "book" },
    },
    {
      bounds: { x: 625, y: 0, width: 625, height: 843 },
      action: { type: "message", text: "services" },
    },
    {
      bounds: { x: 1250, y: 0, width: 625, height: 843 },
      action: { type: "message", text: "hours" },
    },
    {
      bounds: { x: 1875, y: 0, width: 625, height: 843 },
      action: { type: "message", text: "human" },
    },
  ],
};

async function main() {
  const imagePath = path.join(__dirname, "..", "assets", "rich-menu.png");
  if (!fs.existsSync(imagePath)) {
    console.error(`Image not found at ${imagePath}`);
    console.error(
      "Generate or add a 2500x843 (or 2500x1686) PNG/JPEG at that path first."
    );
    process.exit(1);
  }

  console.log("Creating rich menu...");
  const { richMenuId } = await client.createRichMenu(richMenuRequest);
  console.log("Created:", richMenuId);

  console.log("Uploading image...");
  const imageBuffer = fs.readFileSync(imagePath);
  await blobClient.setRichMenuImage(
    richMenuId,
    new Blob([imageBuffer], { type: "image/png" })
  );
  console.log("Image uploaded.");

  console.log("Setting as default for all users...");
  await client.setDefaultRichMenu(richMenuId);
  console.log("Done. All users will see this menu (existing users may need");
  console.log("to reopen the chat once for it to appear).");
}

main().catch((err) => {
  console.error("Rich menu setup failed:", err);
  process.exit(1);
});