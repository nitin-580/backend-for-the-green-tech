const User = require("../models/User");
const Gamification = require("../models/Gamification");
const generateToken = require("../utils/generateToken");
const createError = require("../utils/createError");

const validRoles = ["USER", "COLLECTOR", "REPAIR", "ADMIN"];

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return next(createError("Name, email and password are required", 400));
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return next(createError("User already exists", 400));
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: validRoles.includes(role) ? role : "USER"
    });

    await Gamification.findOneAndUpdate(
      { userId: user._id },
      { userId: user._id, score: 0, ecoImpact: 0 },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({
      success: true,
      data: {
        token: generateToken(user),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          cardToken: user.cardToken,
          wallet: user.wallet,
          earnings: user.earnings,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError("Email and password are required", 400));
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return next(createError("Invalid credentials", 401));
    }

    const isPasswordValid = await user.comparePassword(password);

    if (!isPasswordValid) {
      return next(createError("Invalid credentials", 401));
    }

    return res.json({
      success: true,
      data: {
        token: generateToken(user),
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          cardToken: user.cardToken,
          wallet: user.wallet,
          earnings: user.earnings,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login
};
