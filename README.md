# Google Calendar — Evening Digest

Sends you a neatly formatted email every day at 6PM with everything on your Google Calendar for the next 2 weeks.
Supports multiple recipients and automatically skips excluded events.

No servers. No AWS. No costs. Runs entirely inside your free Google account.

---

## Features

- Daily 6PM email summarising your next 2 weeks
- Events grouped neatly by date, sorted chronologically
- Supports multiple email recipients
- Filters out events by prefix (e.g. skip anything starting with "Pay")
- Shows "All day" for all-day events, time for timed events
- Plain-text email — no broken characters, no formatting issues
- Runs automatically every day — even when your computer is off
- Completely free — uses Google Apps Script

---

## Prerequisites

- A Google account
- A Google Calendar with events
- That's it

---

## Setup Guide

### Step 1 — Open Google Apps Script

1. Go to [script.google.com](https://script.google.com)
2. Click **New project** (top left)
3. Delete all the placeholder code in the editor

---

### Step 2 — Paste the script

1. Open [calendar_evening_digest.gs](./calendar_evening_digest.gs) from this repo
2. Copy the entire contents
3. Paste into the Apps Script editor

---

### Step 3 — Set your email addresses

Near the top of the script find this line:

```javascript
var RECIPIENTS = ["your@email.com"];
```

Replace with your address or addresses:

```javascript
var RECIPIENTS = ["first@email.com", "second@email.com"];
```

---

### Step 4 — Save the project

1. Press **Ctrl+S** / **Cmd+S**
2. Name it something like `Calendar Evening Digest`

---

### Step 5 — Set the correct timezone

1. Click the **cog icon** (Project Settings) in the left sidebar
2. Scroll to **Time zone**
3. Set it to `(GMT-05:00) America/New_York`
4. This controls when 6PM actually fires

---

### Step 6 — Authorise permissions

1. In the dropdown at the top select **`eveningDigest`**
2. Click **Run**
3. A popup will ask you to grant permissions — click through and allow it
   - It needs **Google Calendar** access to read events
   - It needs **Gmail** access to send emails

> You may see a warning saying "Google hasn't verified this app." This is normal for personal scripts.
> Click **Advanced** then **Go to Calendar Evening Digest (unsafe)** to proceed.
> The script only ever accesses your own account.

This first run also acts as a test — check your inbox for the digest email.

---

### Step 7 — Set the daily 6PM trigger

1. Switch the dropdown to **`createEveningDigestTrigger`**
2. Click **Run**
3. Done — the digest will now send every day at 6PM automatically

**To verify the trigger was created:**

- Click the **clock icon** in the left sidebar (Triggers)
- You should see: `eveningDigest` | `Time-driven` | `Daily` | `6pm to 7pm`

---

## Example Email

```
Subject: Your Calendar - Next 2 Weeks

Your calendar for the next 2 weeks
====================================

>> Tuesday, April 7
    * 09:00 AM -- Team Standup
    * 02:00 PM -- Client Call

>> Wednesday, April 8
    * All day -- Company Holiday
    * 10:30 AM -- Performance Review

>> Friday, April 10
    * 02:00 PM -- Timecards

====================================
Sent at 06:00 PM EDT
```

---

## How to Add More Exclusions

Find this line near the top of the script:

```javascript
var EXCLUDED_PREFIXES = ["pay"];
```

Add more words inside the brackets, each in quotes, separated by commas:

```javascript
var EXCLUDED_PREFIXES = ["pay", "private", "hold", "cancel"];
```

**Rules:**

- All lowercase — the script handles capitals automatically
- Matches the **start** of the event title only
- `"pay"` will catch "Pay", "PAY", "Payment due" — but NOT "Salary Pay"
- Save with **Ctrl+S** after editing — takes effect on the next digest

---

## How to Add or Remove Email Recipients

Find this line near the top:

```javascript
var RECIPIENTS = ["your@email.com"];
```

Add or remove addresses as needed — just keep the square brackets and quotes:

```javascript
// One recipient
var RECIPIENTS = ["only@email.com"];

// Three recipients
var RECIPIENTS = ["alice@email.com", "bob@email.com", "carol@email.com"];
```

Save with **Ctrl+S** — takes effect on the next digest.

---

## How to Change the Digest Time

Find this line in `createEveningDigestTrigger()`:

```javascript
.atHour(18)
```

Change `18` to any hour using 24-hour format:

| Value | Time |
|-------|------|
| `7` | 7AM |
| `8` | 8AM |
| `12` | 12PM (noon) |
| `17` | 5PM |
| `18` | 6PM (default) |
| `20` | 8PM |

After changing, save and re-run `createEveningDigestTrigger()` to apply.

---

## How to Change the Lookahead Window

By default the digest shows 2 weeks ahead. To change it find this line in `eveningDigest()`:

```javascript
var end = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
```

Change `14` to any number of days:

```javascript
var end = new Date(Date.now() + 7  * 24 * 60 * 60 * 1000);  // 1 week
var end = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);  // 2 weeks (default)
var end = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);  // 1 month
```

Save with **Ctrl+S** — takes effect on the next digest.

---

## Troubleshooting

**Not receiving the digest email**

- Click the **lines icon** (Executions) in the left sidebar
- Check the last few runs for errors in red
- Make sure `createEveningDigestTrigger` was run and appears under the clock icon
- Check your spam folder
- Make sure your `RECIPIENTS` addresses are correct

**Digest fires at the wrong time**

- Check your timezone in Project Settings (cog icon)
- Make sure it is set to `America/New_York` (or your local timezone)
- Re-run `createEveningDigestTrigger()` after changing the timezone

**Digest shows no events but I have events**

- Your calendar may be hidden — check Google Calendar settings
- The `isOwnedByMe()` filter skips calendars shared with you — if you need shared calendars, find this line: `if (cal.isHidden() || !cal.isOwnedByMe()) return;` and remove the `|| !cal.isOwnedByMe()` part

**Getting duplicate digests**

- You may have run `createEveningDigestTrigger()` multiple times
- Go to the **Triggers** tab (clock icon), delete all triggers for `eveningDigest`, and re-run `createEveningDigestTrigger()` once

**The "Google hasn't verified this app" warning**

- This is expected for personal scripts — see Step 6 above

---

## Privacy and Security

- This script runs entirely within your own Google account
- No data is sent to any third-party servers
- No API keys or external services required
- Code is only visible to you unless you explicitly share the project

---

## Configuration Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `RECIPIENTS` | `["your@email.com"]` | List of email addresses to send the digest to |
| `EXCLUDED_PREFIXES` | `["pay"]` | Event title prefixes to skip (case-insensitive) |
| Digest time | 6PM | Change `atHour(18)` in `createEveningDigestTrigger()` |
| Lookahead window | 14 days | Change `14` in the end date calculation |
| Timezone | America/New_York | Set in Project Settings (cog icon) |

---

## Functions

| Function | Purpose |
|----------|---------|
| `eveningDigest()` | Main function — runs on timer |
| `createEveningDigestTrigger()` | Sets up daily 6PM trigger — run once |

---

## Project Settings

| Setting | Value |
|---------|-------|
| Time zone | `(GMT-05:00) America/New_York` |

---

## Repository Structure

```
calendar-evening-digest/
├── README.md                      <- You are here
└── calendar_evening_digest.gs     <- The Apps Script code
```

---

## Licence

MIT — free to use, modify, and share.

---

*Built with Google Apps Script. No servers required.*
