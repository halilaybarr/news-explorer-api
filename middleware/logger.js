const winston = require('winston');
const expressWinston = require('express-winston');
const { IS_TEST } = require('../utils/config');

const createTransports = (filename) => [
  new winston.transports.File({
    filename,
    silent: IS_TEST,
  }),
];

const requestLogger = expressWinston.logger({
  transports: createTransports('request.log'),
  format: winston.format.json(),
  headerBlacklist: ['authorization', 'cookie'],
  bodyBlacklist: ['password'],
});

const errorLogger = expressWinston.errorLogger({
  transports: createTransports('error.log'),
  format: winston.format.json(),
  headerBlacklist: ['authorization', 'cookie'],
  bodyBlacklist: ['password'],
});

module.exports = {
  requestLogger,
  errorLogger,
};
