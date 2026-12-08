const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | Parcel ${trackingId} to ${destinationCity} for ${email}`
    );

    // Simulate 2-second asynchronous SMS gateway call
    await delay(2000);

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | SMS sent for ${trackingId} to ${email}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} |`, err.message);
  }
});
