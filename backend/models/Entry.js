// models/Entry.js
import mongoose from "mongoose";

const CoordsSchema = new mongoose.Schema(
  {
    lat: { type: Number, required: true, min: -90, max: 90 },
    lng: { type: Number, required: true, min: -180, max: 180 },
  },
  { _id: false }
);

const EntrySchema = new mongoose.Schema(
  {
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    title: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    date: {
      type: String,
      required: true,
    },
    photos: {
      type: [String],
      validate: {
        validator: (photos) => photos.length <= 3,
        message: "An entry can have at most 3 photos",
      },
    },
    text: {
      type: String,
      required: true,
    },
    tags: {
      type: [{ type: String, trim: true, lowercase: true, maxlength: 30 }],
      validate: {
        validator: (tags) => tags.length <= 10,
        message: "An entry can have at most 10 tags",
      },
    },
    favorite: { type: Boolean, default: false },
    // Map pin; absent when the writer did not place one.
    coords: { type: CoordsSchema },
  }
);

export default mongoose.model("Entry", EntrySchema);
