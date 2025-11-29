# Birthday Bot for Slack

A simple Slack bot that automatically announces birthdays from a Google Sheets spreadsheet. Runs daily on Firebase Cloud Functions.

## Features

- Reads birthday data from Google Sheets
- Posts daily birthday announcements to a Slack channel
- Runs automatically on a schedule (default: 9:00 AM daily)
- Hosted on Firebase (serverless, free tier available)
- Manual trigger endpoint for testing

## Prerequisites

- Node.js 18 or higher
- Firebase account
- Google Cloud account (for Sheets API)
- Slack workspace with admin permissions

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Google Sheets

1. Create a new Google Sheet with the following format:

   | Name | Birthday |
   |------|----------|
   | John Doe | 3/15/1990 |
   | Jane Smith | 7/22/1995 |

   - Column A: Name
   - Column B: Birthday (MM/DD or MM/DD/YYYY format)
   - First row should be headers
   - Year is optional - the bot only checks month/day for announcements

2. Copy the Sheet ID from the URL:
   `https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit`

### 3. Set Up Google Cloud Service Account

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google Sheets API:
   - Go to "APIs & Services" > "Library"
   - Search for "Google Sheets API"
   - Click "Enable"
4. Create a service account:
   - Go to "APIs & Services" > "Credentials"
   - Click "Create Credentials" > "Service Account"
   - Fill in the details and click "Create"
   - Skip optional steps and click "Done"
5. Create and download the key:
   - Click on the created service account
   - Go to "Keys" tab
   - Click "Add Key" > "Create new key"
   - Choose JSON format
   - Save the file as `service-account.json` in the project root
6. Share your Google Sheet with the service account email:
   - Open your Google Sheet
   - Click "Share"
   - Add the service account email (found in the JSON file as `client_email`)
   - Give it "Viewer" permissions

### 4. Set Up Slack Bot

1. Go to [Slack API](https://api.slack.com/apps)
2. Click "Create New App" > "From scratch"
3. Name your app (e.g., "Birthday Bot") and select your workspace
4. Add Bot Token Scopes:
   - Go to "OAuth & Permissions"
   - Under "Scopes" > "Bot Token Scopes", add:
     - `chat:write`
     - `chat:write.public`
5. Install the app to your workspace:
   - Click "Install to Workspace"
   - Authorize the app
6. Copy the "Bot User OAuth Token" (starts with `xoxb-`)
7. Get your channel ID:
   - Open Slack, right-click on the channel
   - Select "View channel details"
   - Scroll down to find the Channel ID

### 5. Set Up Firebase

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase project:
   ```bash
   firebase init
   ```
   - Select "Functions"
   - Choose "Use an existing project" or create a new one
   - Select JavaScript (we'll use TypeScript via our config)
   - Don't overwrite existing files

4. Set up environment variables:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and fill in your values:
     ```
     SLACK_BOT_TOKEN=xoxb-your-token-here
     SLACK_CHANNEL_ID=your-channel-id
     GOOGLE_SHEET_ID=your-sheet-id
     GOOGLE_SHEET_NAME=Birthdays
     ```

### 6. Deploy to Firebase

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy:
   ```bash
   firebase deploy --only functions
   ```

3. After deployment, Firebase will provide URLs for your functions:
   - `checkBirthdays` - Runs on schedule
   - `checkBirthdaysManual` - HTTP endpoint for manual testing

### 7. Configure Timezone (Optional)

Edit the timezone in [src/index.ts:16](src/index.ts#L16):

```typescript
timeZone: 'America/Chicago', // Change to your timezone
```

See [list of timezone names](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones).

## Testing

### Manual Test via HTTP Endpoint

After deployment, test the bot using the manual trigger:

```bash
curl YOUR_MANUAL_FUNCTION_URL
```

This will immediately check for birthdays and post to Slack if any are found today.

### Local Testing

1. Set up local environment variables in `.env` file
2. Run the emulator:
   ```bash
   npm run serve
   ```

## Updating the Birthday List

Simply update the Google Sheet. The bot will automatically read the latest data on each run.

## Customization

### Change Schedule

Edit the cron expression in [src/index.ts:10](src/index.ts#L10):

```typescript
.schedule('0 9 * * *') // Format: minute hour day month dayOfWeek
```

Examples:
- `'0 9 * * *'` - 9:00 AM daily
- `'30 8 * * 1-5'` - 8:30 AM on weekdays
- `'0 12 * * *'` - 12:00 PM daily

### Customize Messages

Edit the message format in [src/slack.ts](src/slack.ts) to change how birthdays are announced.

## Costs

- Firebase: Free tier includes 2M function invocations/month (way more than needed)
- Google Sheets API: Free for this use case
- Slack: Free

## Troubleshooting

- **"Missing required environment variables"**: Ensure Firebase config is set correctly
- **Google Sheets API errors**: Check that the service account has access to the sheet
- **Slack posting errors**: Verify the bot token and channel ID are correct
- **Function not running**: Check Firebase Console > Functions > Logs

## Project Structure

```
birthday-bot/
├── src/
│   ├── index.ts         # Main Cloud Function with scheduler
│   ├── sheets.ts        # Google Sheets integration
│   └── slack.ts         # Slack API integration
├── firebase.json        # Firebase configuration
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── service-account.json # Google Cloud credentials (not in git)
└── README.md           # This file
```

## Support

For issues or questions, check the Firebase Functions logs:

```bash
firebase functions:log
```
