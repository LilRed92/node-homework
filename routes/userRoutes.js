const express = require("express");
const { register, logon, logoff } = require("../controllers/userController");
const jwtMiddleware = require("../middleware/jwtMiddleware");

const router = express.Router();

/**
 * @openapi
 * /api/users/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/RegisterInput"
 *     responses:
 *       201:
 *         description: User registered, JWT cookie set, CSRF token returned.
 *       400:
 *         description: Bot verification or validation failed, or email already registered.
 */
router.post("/register", register);

/**
 * @openapi
 * /api/users/logon:
 *   post:
 *     summary: Log on
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/LogonInput"
 *     responses:
 *       200:
 *         description: Logged on, JWT cookie set, CSRF token returned.
 *       401:
 *         description: Invalid email or password.
 */
router.post("/logon", logon);

/**
 * @openapi
 * /api/users/logoff:
 *   post:
 *     summary: Log off
 *     tags: [Users]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/csrfToken"
 *     responses:
 *       200:
 *         description: Logged off successfully.
 *       401:
 *         description: No user is authenticated.
 */
router.post("/logoff", jwtMiddleware, logoff);

module.exports = router;
