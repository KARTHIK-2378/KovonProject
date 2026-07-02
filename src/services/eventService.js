const db = require('../db/database');

/**
 * Creates a new business event in the database.
 * @param {string} event_type - The type of business event (e.g. 'order_placed')
 * @param {object} data - The payload associated with the event
 * @returns {Promise<number>} tracking_id - The ID of the inserted event (used as tracking_id)
 */
async function createEvent(event_type, data) {
  try {
    const payload = JSON.stringify(data);
    const stmt = db.prepare('INSERT INTO events (event_type, payload) VALUES (?, ?)');
    const info = stmt.run(event_type, payload);
    const tracking_id = info.lastInsertRowid;
    return tracking_id;
  } catch (error) {
    throw new Error(`Database insert failure: ${error.message}`);
  }
}

module.exports = {
  createEvent
};
