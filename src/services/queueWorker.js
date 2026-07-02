const { updateNotificationStatus } = require('./notificationService');

// In-memory queue represented by a simple JavaScript array
const queue = [];

/**
 * Adds a notification to the in-memory queue.
 * @param {object} notification - The notification structure containing necessary fields
 */
function enqueueNotification(notification) {
  queue.push(notification);
  console.log(`[Queue] Notification enqueued. ID: ${notification.notification_id}. Queue size: ${queue.length}`);
}

/**
 * Background loop that processes enqueued items.
 */
async function processQueue() {
  if (queue.length === 0) {
    // If the queue is empty, check again in 500ms
    setTimeout(processQueue, 500);
    return;
  }

  // Dequeue the first notification item
  const notification = queue.shift();
  const { notification_id, retry_count } = notification;

  // Calculate a random delay between 500 ms and 1000 ms
  const delay = Math.floor(Math.random() * (1000 - 500 + 1)) + 500;

  console.log(`[Worker] Dequeued notification ${notification_id}. Delaying execution by ${delay}ms.`);

  setTimeout(async () => {
    try {
      // Simulate 10% failure rate
      const isSuccess = Math.random() >= 0.1;

      if (isSuccess) {
        const status = 'completed';
        await updateNotificationStatus(notification_id, status);
        console.log(`[Worker] Notification ${notification_id} processing completed successfully.`);
      } else {
        const status = 'failed';
        const updatedRetryCount = (retry_count || 0) + 1;
        await updateNotificationStatus(notification_id, status, updatedRetryCount);
        console.log(`[Worker] Notification ${notification_id} processing failed. Retries: ${updatedRetryCount}.`);
      }
    } catch (error) {
      console.error(`[Worker] Queue processing failure for notification ${notification_id}:`, error.message);
    } finally {
      // Recurse to process the next item
      processQueue();
    }
  }, delay);
}

/**
 * Starts the background queue worker loop.
 */
function startWorker() {
  console.log('[Worker] Starting background worker queue process...');
  processQueue();
}

module.exports = {
  enqueueNotification,
  startWorker,
  queue
};
