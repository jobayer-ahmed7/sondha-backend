import mongoose from 'mongoose';
import app from './app';
import config from './app/config';

let connectionPromise: Promise<typeof mongoose> | undefined;

const connectToDatabase = async () => {
  if (!config.mongoUri) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
  connectionPromise ??= mongoose.connect(config.mongoUri);
  return connectionPromise;
};

const handler = async (req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) => {
  await connectToDatabase();
  return app(req, res);
};

export default handler;

async function main() {
  try {
    await connectToDatabase();
    app.listen(config.port, () => {
      console.log(`SondhaStore server listening on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.VERCEL !== '1') {
  void main();
}
