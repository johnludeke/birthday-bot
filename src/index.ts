import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onRequest } from 'firebase-functions/v2/https';
import { defineString } from 'firebase-functions/params';
import { getBirthdays, getTodaysBirthdays } from './sheets';
import { postBirthdayAnnouncement } from './slack';

// Define environment variables
const SLACK_BOT_TOKEN = defineString('SLACK_BOT_TOKEN');
const SLACK_CHANNEL_ID = defineString('SLACK_CHANNEL_ID');
const GOOGLE_SHEET_ID = defineString('GOOGLE_SHEET_ID');
const GOOGLE_SHEET_NAME = defineString('GOOGLE_SHEET_NAME');

export const checkBirthdays = onSchedule(
  {
    schedule: '0 9 * * *', // Run every day at 9:00 AM
    timeZone: 'America/Chicago', // Change this to your timezone
  },
  async (event) => {
    console.log('Running birthday check...');

    try {
      const slackToken = SLACK_BOT_TOKEN.value();
      const channelId = SLACK_CHANNEL_ID.value();
      const sheetId = GOOGLE_SHEET_ID.value();
      const sheetName = GOOGLE_SHEET_NAME.value();

      // Get all birthdays from the sheet
      const allBirthdays = await getBirthdays(sheetId, sheetName);
      console.log(`Loaded ${allBirthdays.length} birthdays from sheet`);

      // Filter to today's birthdays
      const todaysBirthdays = getTodaysBirthdays(allBirthdays);
      console.log(`Found ${todaysBirthdays.length} birthdays today`);

      // Post announcement if there are birthdays today
      if (todaysBirthdays.length > 0) {
        await postBirthdayAnnouncement(
          slackToken,
          channelId,
          todaysBirthdays
        );
      }

      console.log('Birthday check completed successfully');
    } catch (error) {
      console.error('Error in birthday check:', error);
      throw error;
    }
  }
);

// Manual trigger function for testing
export const checkBirthdaysManual = onRequest(
  { invoker: 'public' },
  async (req, res) => {
  console.log('Manual birthday check triggered');

  try {
    const slackToken = SLACK_BOT_TOKEN.value();
    const channelId = SLACK_CHANNEL_ID.value();
    const sheetId = GOOGLE_SHEET_ID.value();
    const sheetName = GOOGLE_SHEET_NAME.value();

    const allBirthdays = await getBirthdays(sheetId, sheetName);
    const todaysBirthdays = getTodaysBirthdays(allBirthdays);

    if (todaysBirthdays.length > 0) {
      await postBirthdayAnnouncement(
        slackToken,
        channelId,
        todaysBirthdays
      );
      res.status(200).send(`Posted ${todaysBirthdays.length} birthday announcement(s)`);
    } else {
      res.status(200).send('No birthdays today');
    }
  } catch (error) {
    console.error('Error in manual birthday check:', error);
    res.status(500).send('Error: ' + error);
  }
});
