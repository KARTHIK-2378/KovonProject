const db = require('../db/database');

/**
 * Creates a notification record in the database.
 * @param {number} event_id - The ID of the event triggering this notification
 * @param {string} recipient - The recipient email/identifier
 * @param {string} channel - The notification channel (defaults to 'email')
 * @returns {Promise<object>} The created notification object with ID and status
 */
async function createNotification(event_id, recipient, channel = 'email') {
  try {
    const status = 'pending';
    const stmt = db.prepare(
      'INSERT INTO notifications (event_id, recipient, channel, status) VALUES (?, ?, ?, ?)'
    );
    const info = stmt.run(event_id, recipient, channel, status);
    const notification_id = info.lastInsertRowid;
    return {
      notification_id,
      event_id,
      recipient,
      channel,
      status,
      retry_count: 0
    };
  } catch (error) {
    throw new Error(`Notification insert failure: ${error.message}`);
  }
}

/**
 * Updates a notification status and retry count in the database.
 * @param {number} notification_id - The ID of the notification to update
 * @param {string} status - The new status ('completed' or 'failed')
 * @param {number} retry_count - The updated retry count
 */
async function updateNotificationStatus(notification_id, status, retry_count = null) {
  try {
    let stmt;
    if (retry_count !== null) {
      stmt = db.prepare(
        'UPDATE notifications SET status = ?, retry_count = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      );
      stmt.run(status, retry_count, notification_id);
    } else {
      stmt = db.prepare(
        'UPDATE notifications SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
      );
      stmt.run(status, notification_id);
    }
  } catch (error) {
    throw new Error(`Database update failure: ${error.message}`);
  }
}

module.exports = {
  createNotification,
  updateNotificationStatus
};
