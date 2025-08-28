import mongoose from 'mongoose';

export const connectDB = async (uri) => {
  if (!uri) throw new Error('MONGODB_URI missing');
  await mongoose.connect(uri, {
    autoIndex: true
  });
  console.log('MongoDB connected');
};
