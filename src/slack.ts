import { WebClient } from '@slack/web-api';
import { BirthdayEntry } from './sheets';

export async function postBirthdayAnnouncement(
  token: string,
  channelId: string,
  birthdays: BirthdayEntry[]
): Promise<void> {
  if (birthdays.length === 0) {
    console.log('No birthdays to announce today.');
    return;
  }

  const client = new WebClient(token);

  let message = ':birthday: *Birthday Announcement!* :birthday:\n\n';

  if (birthdays.length === 1) {
    message += `Today is *${birthdays[0].name}*'s birthday! :tada:\n`;
    message += `Happy Birthday, ${birthdays[0].name}! :cake:`;
  } else {
    message += 'Today we celebrate:\n';
    birthdays.forEach((birthday) => {
      message += `• *${birthday.name}* :tada:\n`;
    });
    message += '\nHappy Birthday to all! :cake:';
  }

  try {
    await client.chat.postMessage({
      channel: channelId,
      text: message,
      unfurl_links: false,
      unfurl_media: false,
    });

    console.log(`Birthday announcement posted for: ${birthdays.map(b => b.name).join(', ')}`);
  } catch (error) {
    console.error('Error posting to Slack:', error);
    throw error;
  }
}
