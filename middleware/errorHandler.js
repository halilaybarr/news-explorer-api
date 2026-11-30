const {
  BAD_REQUEST,
  PAYLOAD_TOO_LARGE,
  INTERNAL_SERVER_ERROR,
} = require('../utils/constants');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(BAD_REQUEST).send({ message: 'Invalid JSON payload' });
  }

  if (err.type === 'entity.too.large') {
    return res.status(PAYLOAD_TOO_LARGE).send({ message: 'Request payload is too large' });
  }

  const { statusCode = INTERNAL_SERVER_ERROR, message } = err;
  return res.status(statusCode).send({
    message: statusCode === INTERNAL_SERVER_ERROR
      ? 'An error occurred on the server'
      : message,
  });
};

module.exports = errorHandler;
