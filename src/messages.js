const { businessName, hours, location, phone, services, availableTimes } =
  require("./businessConfig");

// --- Main menu, shown on follow and whenever the user seems lost ---
function mainMenu() {
  return {
    type: "text",
    text: `Welcome to ${businessName} 👋\nWhat can I help you with?`,
    quickReply: {
      items: [
        qrMessage("📅 Book appointment", "book"),
        qrMessage("💇 Services & prices", "services"),
        qrMessage("🕐 Hours & location", "hours"),
        qrMessage("❓ Talk to staff", "human"),
      ],
    },
  };
}

// --- Rich Flex Message: photo carousel of services, one card each ---
function servicesFlex() {
  return {
    type: "flex",
    altText: "Our services and prices",
    contents: {
      type: "carousel",
      contents: services.map((s) => serviceBubble(s)),
    },
  };
}

function serviceBubble(s) {
  return {
    type: "bubble",
    size: "kilo",
    hero: {
      type: "image",
      url: s.image,
      size: "full",
      aspectRatio: "3:2",
      aspectMode: "cover",
    },
    body: {
      type: "box",
      layout: "vertical",
      spacing: "sm",
      paddingAll: "16px",
      contents: [
        s.tag
          ? {
              type: "box",
              layout: "baseline",
              contents: [
                {
                  type: "text",
                  text: s.tag.toUpperCase(),
                  size: "xxs",
                  weight: "bold",
                  color: "#F7F3EA",
                },
              ],
              backgroundColor: "#C08A3E",
              cornerRadius: "4px",
              paddingAll: "4px",
              paddingStart: "8px",
              paddingEnd: "8px",
              flex: 0,
            }
          : { type: "filler" },
        {
          type: "text",
          text: s.label,
          weight: "bold",
          size: "md",
          color: "#2B1D14",
          margin: "sm",
        },
        {
          type: "text",
          text: `${s.price} · ${s.durationMin} min`,
          size: "sm",
          color: "#5C6E4E",
        },
      ],
    },
    footer: {
      type: "box",
      layout: "vertical",
      paddingAll: "12px",
      contents: [
        {
          type: "button",
          style: "primary",
          color: "#2B1D14",
          action: {
            type: "message",
            label: "Book this",
            text: `svc:${s.id}`,
          },
        },
      ],
    },
  };
}

function hoursText() {
  return {
    type: "text",
    text: `🕐 Hours: ${hours}\n📍 Location: ${location}\n📞 Phone: ${phone}`,
    quickReply: quickReplyMenu(),
  };
}

// --- Booking flow steps ---
function askService() {
  return {
    type: "text",
    text: "Which service would you like to book?",
    quickReply: {
      items: services
        .map((s) => qrMessage(s.label, `svc:${s.id}`))
        .concat([qrMessage("⬅️ Cancel", "cancel")]),
    },
  };
}

function askTime(serviceLabel) {
  return {
    type: "text",
    text: `Got it — ${serviceLabel}. What time works for you today?`,
    quickReply: {
      items: availableTimes
        .map((t) => qrMessage(t, `time:${t}`))
        .concat([qrMessage("⬅️ Cancel", "cancel")]),
    },
  };
}

function askName() {
  return {
    type: "text",
    text: "Last step — what name should we book this under? (Just type it below.)",
  };
}

function confirmBooking(booking) {
  return {
    type: "flex",
    altText: `Booking confirmed for ${booking.name}`,
    quickReply: quickReplyMenu(),
    contents: {
      type: "bubble",
      header: {
        type: "box",
        layout: "vertical",
        backgroundColor: "#5C6E4E",
        paddingAll: "16px",
        contents: [
          {
            type: "text",
            text: "BOOKING CONFIRMED",
            color: "#F7F3EA",
            weight: "bold",
            size: "sm",
          },
          {
            type: "text",
            text: booking.name,
            color: "#F7F3EA",
            weight: "bold",
            size: "xl",
            margin: "sm",
          },
        ],
      },
      body: {
        type: "box",
        layout: "vertical",
        paddingAll: "16px",
        spacing: "md",
        contents: [
          timelineRow("●", "#5C6E4E", "Booking received", true),
          timelineRow("●", "#C08A3E", `${booking.serviceLabel} · ${booking.time}`, false),
        ],
      },
      footer: {
        type: "box",
        layout: "vertical",
        paddingAll: "12px",
        contents: [
          {
            type: "button",
            style: "primary",
            color: "#2B1D14",
            action: { type: "message", label: "Book another", text: "book" },
          },
        ],
      },
    },
  };
}

function timelineRow(dot, dotColor, label, showLine) {
  return {
    type: "box",
    layout: "horizontal",
    spacing: "md",
    contents: [
      {
        type: "text",
        text: dot,
        color: dotColor,
        size: "sm",
        flex: 0,
      },
      {
        type: "text",
        text: label,
        size: "sm",
        color: "#2B1D14",
        wrap: true,
      },
    ],
  };
}

function humanHandoff() {
  return {
    type: "text",
    text: `I've let our staff know you'd like to chat. You can also call us directly at ${phone}.`,
    quickReply: quickReplyMenu(),
  };
}

function fallback() {
  return {
    type: "text",
    text: "Sorry, I didn't catch that. Here's what I can help with:",
    quickReply: quickReplyMenu(),
  };
}

// --- Shared helpers ---
function qrMessage(label, text) {
  return {
    type: "action",
    action: { type: "message", label: label.slice(0, 20), text },
  };
}

function quickReplyMenu() {
  return {
    items: [
      qrMessage("📅 Book appointment", "book"),
      qrMessage("💇 Services & prices", "services"),
      qrMessage("🕐 Hours & location", "hours"),
    ],
  };
}

module.exports = {
  mainMenu,
  servicesFlex,
  hoursText,
  askService,
  askTime,
  askName,
  confirmBooking,
  humanHandoff,
  fallback,
};