const { createEvent } = require('../services/eventService');
const { createNotification } = require('../services/notificationService');
const { enqueueNotification } = require('../services/queueWorker');

/**
 * Controller to handle incoming business events.
 */
async function postEvent(req, res, next) {
  try {
    const { event_type, recipient, data } = req.body;

    // Validate that required fields are present
    if (!event_type || !recipient) {
      return res.status(400).json({
        error: 'event_type and recipient are required'
      });
    }

    // Default notification channel is email
    const channel = 'email';

    // Store event in database and get the tracking_id (event_id)
    const tracking_id = await createEvent(event_type, data || {});

    // Create a pending notification record associated with the event
    const notification = await createNotification(tracking_id, recipient, channel);
    const { notification_id, status } = notification;

    // Push the notification to the in-memory queue
    enqueueNotification(notification);

    // Immediately return HTTP 202 Accepted
    return res.status(202).json({
      message: 'Event accepted for processing',
      tracking_id,
      notification_id,
      status
    });
  } catch (error) {
    // Pass database insert / notification insert failures to global error handling
    next(error);
  }
}

module.exports = {
  postEvent
};
