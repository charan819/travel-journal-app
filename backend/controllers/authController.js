import User from "../models/User.js";
import Entry from "../models/Entry.js";
import bcrypt from "bcryptjs";
import { createError } from "../utils/error.js";
import jwt from "jsonwebtoken";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

// CROSS_SITE is for a client hosted on another site, such as GitHub Pages.
const cookieOptions = () => {
  const crossSite = process.env.CROSS_SITE === "true";
  return {
    httpOnly: true,
    sameSite: crossSite ? "none" : "lax",
    secure: crossSite || process.env.NODE_ENV === "production",
    partitioned: crossSite,
  };
};

// Rejects query objects such as { "$ne": null } as well as missing fields.
const isFilledString = (value) =>
  typeof value === "string" && value.trim() !== "";

export const register = async (req, res, next) => {
  try {
    const { username, email, password, profilePicture } = req.body ?? {};
    if (![username, email, password].every(isFilledString))
      return next(createError(400, "Username, email and password are required"));

    if (await User.findOne({ email }))
      return next(createError(409, "User with given email already exists"));
    if (await User.findOne({ username }))
      return next(createError(409, "That username is already taken"));

    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);

    await User.create({ username, email, profilePicture, password: hash });
    res.status(200).send("User has been created.");
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { username, password: attempt } = req.body ?? {};
    if (![username, attempt].every(isFilledString))
      return next(createError(400, "Username and password are required"));

    const user = await User.findOne({ username });
    if (!user) return next(createError(404, "User not found!"));

    const isPasswordCorrect = await bcrypt.compare(attempt, user.password);
    if (!isPasswordCorrect)
      return next(createError(400, "Wrong password or username!"));

    const token = jwt.sign(
      { id: user._id, isAdmin: user.isAdmin },
      process.env.JWT,
      { expiresIn: SESSION_MS / 1000 }
    );

    const { password, isAdmin, ...otherDetails } = user._doc;
    res
      .cookie("access_token", token, { ...cookieOptions(), maxAge: SESSION_MS })
      .status(200)
      .json({ details: { ...otherDetails }, isAdmin });
  } catch (err) {
    next(err);
  }
};

// Change your own picture, username or password.
export const updateProfile = async (req, res, next) => {
  try {
    const { username, profilePicture, currentPassword, newPassword } =
      req.body ?? {};
    const user = await User.findById(req.user.id);
    if (!user) return next(createError(404, "User not found!"));

    if (username !== undefined && username !== user.username) {
      if (!isFilledString(username))
        return next(createError(400, "Username cannot be empty"));
      if (await User.findOne({ username }))
        return next(createError(409, "That username is already taken"));
      user.username = username;
    }

    if (typeof profilePicture === "string")
      user.profilePicture = profilePicture;

    if (newPassword) {
      if (!isFilledString(newPassword) || newPassword.length < 6)
        return next(createError(400, "New password needs 6 or more characters"));
      // 400, not 401: a typo here must not log the user out.
      const isCurrentCorrect =
        isFilledString(currentPassword) &&
        (await bcrypt.compare(currentPassword, user.password));
      if (!isCurrentCorrect)
        return next(createError(400, "Current password is wrong"));
      user.password = bcrypt.hashSync(newPassword, bcrypt.genSaltSync(10));
    }

    await user.save();
    const { password, isAdmin, ...details } = user.toObject();
    res.status(200).json({ details });
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res
    .clearCookie("access_token", cookieOptions())
    .status(200)
    .json("Logged out.");
};

export const deleteUser = async (req, res, next) => {
  try {
    const isSelf = req.params.id === req.user.id;
    if (!isSelf && !req.user.isAdmin)
      return next(createError(403, "You can only delete your own account"));

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(createError(404, "User not found!"));
    await Entry.deleteMany({ author: user._id });

    if (isSelf) res.clearCookie("access_token", cookieOptions());
    res.status(200).json("User has been deleted.");
  } catch (err) {
    next(err);
  }
};
