const { services } = require("./businessConfig");
const M = require("./messages");

// In-memory per-user state. Fine for a demo / single-instance deployment;
// swap for Redis or a DB table keyed by userId if the bot needs to survive
// restarts or run across multiple server instances.
const sessions = new Map();

function getSession(userId) {
  if (!sessions.has(userId)) {
    sessions.set(userId, { step: "idle", data: {} });
  }
  return sessions.get(userId);
}

function resetSession(userId) {
  sessions.set(userId, { step: "idle", data: {} });
}

/**
 * Decide the reply (or array of replies) for an incoming text message,
 * given the user's current place in the booking flow.
 * Returns a LINE message object or array of message objects.
 */
function handleMessage(userId, rawText) {
  const text = rawText.trim();
  const lower = text.toLowerCase();
  const session = getSession(userId);

  // Global commands work from any step
  if (lower === "cancel") {
    resetSession(userId);
    return M.mainMenu();
  }
  if (lower === "hours") {
    resetSession(userId);
    return M.hoursText();
  }
  if (lower === "services") {
    resetSession(userId);
    return M.servicesFlex();
  }
  if (lower === "human") {
    resetSession(userId);
    return M.humanHandoff();
  }
  if (lower === "book" && session.step === "idle") {
    session.step = "awaiting_service";
    return M.askService();
  }
  // Service carousel cards ("Book this") send this directly, bypassing the
  // "book" step — so it needs to work as a global shortcut, not just while
  // already in awaiting_service.
  if (lower.startsWith("svc:")) {
    const match = matchService(lower);
    if (!match) return M.askService();
    session.data.serviceId = match.id;
    session.data.serviceLabel = match.label;
    session.step = "awaiting_time";
    return M.askTime(match.label);
  }

  switch (session.step) {
    case "awaiting_service": {
      const match = matchService(lower);
      if (!match) return M.askService();
      session.data.serviceId = match.id;
      session.data.serviceLabel = match.label;
      session.step = "awaiting_time";
      return M.askTime(match.label);
    }

    case "awaiting_time": {
      const time = extractTime(lower);
      if (!time) return M.askTime(session.data.serviceLabel);
      session.data.time = time;
      session.step = "awaiting_name";
      return M.askName();
    }

    case "awaiting_name": {
      if (!text) return M.askName();
      session.data.name = text;
      const booking = { ...session.data };
      resetSession(userId);
      return { reply: M.confirmBooking(booking), completedBooking: booking };
    }

    default: {
      // idle + unrecognized text
      if (["hi", "hello", "start", "menu"].includes(lower)) {
        return M.mainMenu();
      }
      return M.fallback();
    }
  }
}

function matchService(lowerText) {
  const byKeyword = services.find(
    (s) =>
      lowerText.includes(s.id) || lowerText.includes(s.label.toLowerCase())
  );
  if (byKeyword) return byKeyword;
  const byPrefix = lowerText.startsWith("svc:")
    ? services.find((s) => s.id === lowerText.slice(4))
    : null;
  return byPrefix || null;
}

function extractTime(lowerText) {
  const cleaned = lowerText.startsWith("time:")
    ? lowerText.slice(5)
    : lowerText;
  const match = cleaned.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  return match ? cleaned : null;
}

module.exports = { handleMessage, getSession, resetSession };