import mongoose from 'mongoose';
export const User = mongoose.model(
  'User',
  new mongoose.Schema({
    _id: String,
    slug: { type: String, unique: true, sparse: true },
    draft: Object,
    live: Object,
    hash: String,
  }),
);
