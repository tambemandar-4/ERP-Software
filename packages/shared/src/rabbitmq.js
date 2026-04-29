'use strict'; // Enable strict mode

const amqp = require('amqplib'); // RabbitMQ client library
const { EXCHANGE } = require('./events'); // Exchange name from events file
const RECONNECT_MS = 5000;

let connection = null;        // RabbitMQ connection
let channel = null;           // Channel for publish/consume
let logger = null;            // Logger instance
let rabbitmqUrl = null;       // Connection URL

// Store consumers if RabbitMQ is not ready
const pendingConsumers = [];

async function connect(url, log) {

  // Save values for reuse (reconnect scenario)
  rabbitmqUrl = url;
  logger = log;

  try {
    // Create connection to RabbitMQ server
    connection = await amqp.connect(url);

    // Create channel for communication
    channel = await connection.createChannel();

    // Ensure exchange exists (topic-based routing)
    await channel.assertExchange(EXCHANGE, 'topic', { durable: true });

    // Log successful connection
    logger.info('RabbitMQ connected', { exchange: EXCHANGE });


    // ======================================================
    // Register pending consumers (if any)
    // ======================================================
    for (const { queueName, routingKey, handler } of pendingConsumers) {
      await _registerConsumer(queueName, routingKey, handler);
    }

    // Clear pending queue
    pendingConsumers.length = 0;


    // ======================================================
    // CONNECTION EVENT HANDLERS
    // ======================================================

    // Handle connection errors
    connection.on('error', (err) =>
      logger.error('RabbitMQ connection error', { message: err.message })
    );

    // Handle connection close (auto reconnect)
    connection.on('close', () => {

      // Reset connection state
      channel = null;
      connection = null;

      logger.warn('RabbitMQ closed — reconnecting in 5s');

      // Retry connection after delay
      setTimeout(() => connect(rabbitmqUrl, logger), RECONNECT_MS);
    });

  } catch (err) {

    // Log connection failure
    logger && logger.error('RabbitMQ connect failed — retrying in 5s', {
      message: err.message
    });

    // Retry connection
    setTimeout(() => connect(rabbitmqUrl, logger), RECONNECT_MS);
  }
}


// ==========================================================
// PUBLISH EVENT
// Send message to exchange
// ==========================================================
function publish(routingKey, payload) {

  // If channel is not ready, drop event
  if (!channel) {
    logger && logger.warn('RabbitMQ not ready — event dropped', { routingKey });
    return;
  }

  // Convert payload to Buffer (required by RabbitMQ)
  const content = Buffer.from(
    JSON.stringify({
      ...payload,
      _routingKey: routingKey, // Add routing key metadata
      _ts: new Date().toISOString() // Add timestamp
    })
  );

  // Publish message to exchange
  channel.publish(EXCHANGE, routingKey, content, { persistent: true });

  // Log event
  logger && logger.info('Event published', { routingKey });
}


// ==========================================================
// CONSUME EVENT
// Register consumer for queue
// ==========================================================
async function consume(queueName, routingKey, handler) {

  // If channel not ready, store consumer for later
  if (!channel) {

    logger && logger.warn('RabbitMQ not ready — queuing consumer', {
      queue: queueName
    });

    pendingConsumers.push({ queueName, routingKey, handler });
    return;
  }

  // Register consumer immediately
  await _registerConsumer(queueName, routingKey, handler);
}


// ==========================================================
// INTERNAL FUNCTION: REGISTER CONSUMER
// ==========================================================
async function _registerConsumer(queueName, routingKey, handler) {

  // Ensure queue exists
  await channel.assertQueue(queueName, { durable: true });

  // Bind queue to exchange with routing key
  await channel.bindQueue(queueName, EXCHANGE, routingKey);

  // Process one message at a time (avoid overload)
  channel.prefetch(1);

  // Start consuming messages
  channel.consume(queueName, async (msg) => {

    // If message is null, ignore
    if (!msg) return;

    try {
      // Parse message data
      const data = JSON.parse(msg.content.toString());

      // Execute handler function
      await handler(data);

      // Acknowledge message (success)
      channel.ack(msg);

    } catch (err) {

      // Log error
      logger && logger.error('Consumer handler failed — nack', {
        queue: queueName,
        message: err.message
      });

      // Reject message (no retry)
      channel.nack(msg, false, false);
    }
  });

  // Log consumer registration
  logger && logger.info('Consumer registered', {
    queue: queueName,
    routingKey
  });
}


// ==========================================================
// CLOSE CONNECTION
// Gracefully shutdown RabbitMQ
// ==========================================================
async function close() {

  // Close channel
  if (channel)
    await channel.close().catch(() => {});

  // Close connection
  if (connection)
    await connection.close().catch(() => {});
}


// ==========================================================
// EXPORT FUNCTIONS
// ==========================================================
module.exports = {
  connect,   // Connect to RabbitMQ
  publish,   // Publish event
  consume,   // Register consumer
  close      // Close connection
};