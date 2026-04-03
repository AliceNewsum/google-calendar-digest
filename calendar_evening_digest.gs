// ============================================================
// Google Calendar — Evening Digest
// Sends a 2-week calendar summary every day at 6PM EST
// to multiple email addresses
//
// Setup:
//   1. Update RECIPIENTS below
//   2. Save (Ctrl+S / Cmd+S)
//   3. Run eveningDigest() once to test
//   4. Run createEveningDigestTrigger() once to set the timer
//   5. Check timezone in Project Settings = America/New_York
// ============================================================


// ============================================================
// CONFIGURATION — Edit these
// ============================================================

var RECIPIENTS = ["your@email.com"];    // Add as many addresses as you like
                                        // e.g. ["alice@gmail.com", "bob@gmail.com"]

var EXCLUDED_PREFIXES = ["pay"];    // case-insensitive, matches start of title
                                    // add more as needed e.g. ["pay", "private"]


// ============================================================
// eveningDigest()
// Main function — runs daily at 6PM
// Do not rename this function
// ============================================================
function eveningDigest() {
  var now = new Date();

  // From midnight today
  var start = new Date();
  start.setHours(0, 0, 0, 0);

  // To 2 weeks ahead
  var end = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

  var calendars = CalendarApp.getAllCalendars();
  var eventsByDate = {};

  calendars.forEach(function(cal) {
    // Skip hidden calendars and ones you don't own
    if (cal.isHidden() || !cal.isOwnedByMe()) return;

    cal.getEvents(start, end).forEach(function(event) {
      var title      = event.getTitle().trim();
      var titleLower = title.toLowerCase();

      // Check exclusions
      var excluded = EXCLUDED_PREFIXES.some(function(prefix) {
        return titleLower.startsWith(prefix.toLowerCase());
      });
      if (excluded) {
        Logger.log("Skipped (excluded): " + title);
        return;
      }

      // Group events by date
      var dateKey = event.getStartTime().toLocaleDateString("en-US", {
        weekday: "long",
        month:   "long",
        day:     "numeric"
      });

      if (!eventsByDate[dateKey]) eventsByDate[dateKey] = [];

      // Format time — show "All day" for all-day events
      var timeStr = event.isAllDayEvent()
        ? "All day"
        : event.getStartTime().toLocaleTimeString("en-US", {
            hour:   "2-digit",
            minute: "2-digit"
          });

      eventsByDate[dateKey].push(timeStr + " -- " + title);
    });
  });

  // ── Build the email body ──────────────────────────────────
  var dateKeys = Object.keys(eventsByDate);

  var body = "Your calendar for the next 2 weeks\n";
  body    += "====================================\n\n";

  if (dateKeys.length === 0) {
    body += "Nothing scheduled for the next 2 weeks.\n";
  } else {
    dateKeys.forEach(function(date) {
      body += ">> " + date + "\n";
      eventsByDate[date].forEach(function(line) {
        body += "    * " + line + "\n";
      });
      body += "\n";
    });
  }

  body += "====================================\n";
  body += "Sent at " + now.toLocaleTimeString("en-US", {
    hour:         "2-digit",
    minute:       "2-digit",
    timeZoneName: "short"
  });

  var subject = "Your Calendar - Next 2 Weeks";

  // Send to all recipients
  RECIPIENTS.forEach(function(recipient) {
    GmailApp.sendEmail(recipient, subject, body);
    Logger.log("Digest sent to: " + recipient);
  });

  Logger.log("Done. Sent to " + RECIPIENTS.length + " recipients.");
}


// ============================================================
// createEveningDigestTrigger()
// Run this ONCE to set the 6PM daily timer
// Safe to re-run — removes old trigger first to avoid duplicates
// ============================================================
function createEveningDigestTrigger() {
  // Remove any existing triggers for this function
  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if (trigger.getHandlerFunction() === "eveningDigest") {
      ScriptApp.deleteTrigger(trigger);
    }
  });

  // Create the daily 6PM trigger
  ScriptApp.newTrigger("eveningDigest")
    .timeBased()
    .everyDays(1)
    .atHour(18)       // 18 = 6PM in 24hr — uses project timezone
    .nearMinute(0)
    .create();

  Logger.log("Trigger created -- eveningDigest runs daily at 6PM.");
}
