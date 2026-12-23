const mongoose = require('mongoose');

/**
 * Safely URL-encodes unescaped characters (such as '@') in the password
 * portion of a MongoDB connection string if multiple '@' symbols are present.
 */
const normalizeMongoUri = (rawUri) => {
  const schemeEnd = rawUri.indexOf('://');
  const lastAt = rawUri.lastIndexOf('@');

  if (schemeEnd === -1 || lastAt === -1) {
    return rawUri;
  }

  const credentials = rawUri.slice(schemeEnd + 3, lastAt);
  const firstColon = credentials.indexOf(':');

  if (firstColon === -1) {
    return rawUri;
  }

  const username = credentials.slice(0, firstColon);
  const password = credentials.slice(firstColon + 1);

  if (!password.includes('@')) {
    return rawUri;
  }

  const encodedPassword = encodeURIComponent(password);
  return `${rawUri.slice(0, schemeEnd + 3)}${username}:${encodedPassword}${rawUri.slice(lastAt)}`;
};

/**
 * Connect to MongoDB Atlas using MONGO_URI (or MONGO_URL) from environment variables.
 * Fails fast if the connection string is missing or the database is unreachable.
 */
const connectDB = async () => {
  const rawUri = process.env.MONGO_URI || process.env.MONGO_URL;

  if (!rawUri) {
    throw new Error('MongoDB connection URI is missing in environment variables.');
  }

  const mongoUri = normalizeMongoUri(rawUri);

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = { connectDB, normalizeMongoUri };
