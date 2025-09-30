/**
 * Telegram Bot Integration Utilities
 * Handles sending notifications to Telegram when meetings are created
 */

interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
}

interface MeetingNotificationData {
  title: string;
  startTime: string;
  endTime: string;
  roomName: string;
  organizerName: string;
  roomLocation: string;
  roomCapacity: number;
}

/**
 * Sends a message to Telegram using the bot API
 */
export async function sendTelegramMessage(message: TelegramMessage): Promise<boolean> {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !chatId) {
      console.error('Telegram bot configuration missing: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
      return false;
    }

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message.text,
        parse_mode: message.parse_mode || 'HTML',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Telegram API error:', errorData);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return false;
  }
}

/**
 * Formats meeting data into a Telegram message
 */
export function formatMeetingNotification(data: MeetingNotificationData): string {
  const startTime = new Date(data.startTime).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const endTime = new Date(data.endTime).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return `
📅 <b>Cuộc Họp Mới Được Tạo</b>

🏢 <b>Tiêu đề:</b> ${data.title}
👤 <b>Người tổ chức:</b> ${data.organizerName}
🏠 <b>Phòng:</b> ${data.roomName}
📍 <b>Vị trí:</b> ${data.roomLocation}
👥 <b>Sức chứa:</b> ${data.roomCapacity} người
⏰ <b>Thời gian:</b> ${startTime} - ${endTime}

✅ Cuộc họp đã được đặt thành công!
  `.trim();
}

/**
 * Sends a meeting creation notification to Telegram
 */
export async function sendMeetingCreationNotification(meetingData: MeetingNotificationData): Promise<boolean> {
  const message = formatMeetingNotification(meetingData);
  
  return await sendTelegramMessage({
    chat_id: process.env.TELEGRAM_CHAT_ID!,
    text: message,
    parse_mode: 'HTML',
  });
}

/**
 * Sends a meeting cancellation notification to Telegram
 */
export async function sendMeetingCancellationNotification(meetingData: MeetingNotificationData): Promise<boolean> {
  const startTime = new Date(meetingData.startTime).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });

  const message = `
❌ <b>Cuộc Họp Đã Bị Hủy</b>

🏢 <b>Tiêu đề:</b> ${meetingData.title}
👤 <b>Người tổ chức:</b> ${meetingData.organizerName}
🏠 <b>Phòng:</b> ${meetingData.roomName}
⏰ <b>Thời gian dự kiến:</b> ${startTime}

🚫 Cuộc họp đã được hủy bỏ.
  `.trim();

  return await sendTelegramMessage({
    chat_id: process.env.TELEGRAM_CHAT_ID!,
    text: message,
    parse_mode: 'HTML',
  });
} 