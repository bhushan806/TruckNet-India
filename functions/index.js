const { onRequest } = require('firebase-functions/v2/https');
const { setGlobalOptions } = require('firebase-functions/v2');
const next = require('next');

// Set global options for Cloud Functions
setGlobalOptions({
  maxInstances: 10,
  memory: '1GiB',
  timeoutSeconds: 60,
});

// Initialize Next.js app
const nextApp = next({
  dev: false,
  conf: {
    distDir: '.next',
  },
});

const nextjsHandler = nextApp.getRequestHandler();

// Cloud Function to handle all requests
exports.nextjsFunc = onRequest(
  {
    region: 'us-central1', // Change to your preferred region
    memory: '1GiB',
    timeoutSeconds: 60,
  },
  async (req, res) => {
    return nextApp.prepare().then(() => {
      return nextjsHandler(req, res);
    });
  }
);
