import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app';

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI;

let connectionPromise: Promise<typeof mongoose> | undefined;

const connectToDatabase = async () => {
  if (!MONGO_URI) {
    throw new Error('MONGO_URI is not defined in environment variables');
  }
if (!connectionPromise) {
  connectionPromise = mongoose.connect(MONGO_URI);
}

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
    app.listen(PORT, () => {
      console.log(`SondhaStore server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

if (process.env.VERCEL !== '1') {
  void main();
}
