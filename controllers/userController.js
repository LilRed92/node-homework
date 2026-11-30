const crypto = require("crypto");
const util = require("util");
const jwt = require("jsonwebtoken");
const prisma = require("../db/prisma");
const { userSchema } = require("../validation/userSchema");

const scrypt = util.promisify(crypto.scrypt);

// 🔖 [VIDEO: Password hashing with salt and scrypt]
const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
};

const comparePassword = async (inputPassword, storedHash) => {
  if (!storedHash || typeof storedHash !== "string") {
    return false;
  }

  const [salt, key] = storedHash.split(":");
  if (!salt || !key) {
    return false;
  }

  const keyBuffer = Buffer.from(key, "hex");
  const derivedKey = await scrypt(inputPassword, salt, 64);
  return crypto.timingSafeEqual(keyBuffer, derivedKey);
};

// 🔖 [VIDEO: JWT signing and HttpOnly cookie with CSRF token]
const signToken = (userId) => {
  const csrfToken = crypto.randomBytes(32).toString("hex");
  const token = jwt.sign({ id: userId, csrfToken }, process.env.JWT_SECRET, {
    expiresIn: "1d",
  });
  return { token, csrfToken };
};

const issueAuthCookie = (res, userId) => {
  const { token, csrfToken } = signToken(userId);
  res.cookie("jwt", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "Strict",
  });
  return csrfToken;
};

// 🔖 [VIDEO: User registration with Prisma transaction and welcome tasks]
const register = async (req, res, next) => {
  const incomingBody = req.body ?? {};
  const { error, value } = userSchema.validate(incomingBody, {
    abortEarly: false,
  });

  if (error) {
    return res.status(400).json({
      message: "Validation failed",
      details: error.details,
    });
  }

  // 🔖 [VIDEO: Hashing password during registration]
  value.hashedPassword = await hashPassword(value.password);
  delete value.password;
  const { name, email, hashedPassword } = value;

  try {
    const result = await prisma.$transaction(async (tx) => {
      // Create user account (similar to Assignment 6, but using tx instead of prisma)
      const newUser = await tx.user.create({
        data: { email, name, hashedPassword },
        select: { id: true, email: true, name: true },
      });

      // Create 3 welcome tasks using createMany
      const welcomeTaskData = [
        { title: "Complete your profile", userId: newUser.id, priority: "medium" },
        { title: "Add your first task", userId: newUser.id, priority: "high" },
        { title: "Explore the app", userId: newUser.id, priority: "low" },
      ];
      await tx.task.createMany({ data: welcomeTaskData });

      // Fetch the created tasks to return them
      const welcomeTasks = await tx.task.findMany({
        where: {
          userId: newUser.id,
          title: { in: welcomeTaskData.map((t) => t.title) },
        },
        select: {
          id: true,
          title: true,
          isCompleted: true,
          userId: true,
          priority: true,
        },
      });

      return { user: newUser, welcomeTasks };
    });

    const csrfToken = issueAuthCookie(res, result.user.id);
    return res.status(201).json({
      user: { name: result.user.name, email: result.user.email },
      csrfToken,
    });
  } catch (err) {
    if (err.code === "P2002") {
      // send the appropriate error back -- the email was already registered
      return res.status(400).json({ error: "Email already registered" });
    } else {
      return next(err); // the error handler takes care of other errors
    }
  }
};

// 🔖 [VIDEO: User logon with Prisma findUnique and lowercased email]
const logon = async (req, res, next) => {
  const incomingBody = req.body ?? {};
  let { email, password } = incomingBody;

  if (!email || !password) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  email = email.toLowerCase();

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // 🔖 [VIDEO: Comparing passwords during login]
    const passwordMatch = await comparePassword(password, user.hashedPassword);

    if (!passwordMatch) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const csrfToken = issueAuthCookie(res, user.id);
    return res
      .status(200)
      .json({ name: user.name, email: user.email, csrfToken });
  } catch (err) {
    return next(err);
  }
};

const logoff = async (req, res) => {
  res.cookie("jwt", "", { httpOnly: true, expires: new Date(0) });
  return res.status(200).json({ message: "Logged off successfully." });
};

module.exports = { register, logon, logoff, hashPassword, comparePassword };
