import Entry from "../models/Entry.js";
import User from "../models/User.js";
import { createError } from "../utils/error.js";

const EDITABLE_FIELDS = [
  "title",
  "location",
  "date",
  "text",
  "photos",
  "tags",
  "favorite",
  "coords",
];

// Only these fields may come from the client; author comes from the session.
const pickEditable = (body = {}) =>
  Object.fromEntries(
    EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [
      key,
      body[key],
    ])
  );

const findOwnEntry = async (req) => {
  const entry = await Entry.findById(req.params.id);
  if (!entry) throw createError(404, "Entry not found");
  if (String(entry.author) !== req.user.id)
    throw createError(403, "This entry belongs to someone else");
  return entry;
};

export const createEntry = async (req, res, next) => {
  try {
    // Check first, so that no ownerless entry is ever saved.
    if (!(await User.exists({ _id: req.user.id })))
      return next(createError(404, "User not found!"));

    const savedEntry = await Entry.create({
      ...pickEditable(req.body),
      author: req.user.id,
    });
    await User.updateOne(
      { _id: req.user.id },
      { $push: { entries: savedEntry._id } }
    );
    res.status(200).json(savedEntry);
  } catch (err) {
    next(err);
  }
};

export const updateEntry = async (req, res, next) => {
  try {
    const entry = await findOwnEntry(req);
    entry.set(pickEditable(req.body));
    res.status(200).json(await entry.save());
  } catch (err) {
    next(err);
  }
};

export const deleteEntry = async (req, res, next) => {
  try {
    const entry = await findOwnEntry(req);
    await entry.deleteOne();
    await User.updateOne(
      { _id: entry.author },
      { $pull: { entries: entry._id } }
    );
    res.status(200).json("The entry has been deleted");
  } catch (err) {
    next(err);
  }
};

export const getEntries = async (req, res, next) => {
  try {
    if (req.params.userId !== req.user.id)
      return next(createError(403, "You can only view your own entries"));

    const entries = await Entry.find({ author: req.user.id });
    res.status(200).json(entries);
  } catch (err) {
    next(err);
  }
};

export const getEntry = async (req, res, next) => {
  try {
    res.status(200).json(await findOwnEntry(req));
  } catch (err) {
    next(err);
  }
};
