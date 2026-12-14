const express = require("express");
const {
  create,
  index,
  show,
  update,
  deleteTask,
  bulkCreate,
} = require("../controllers/taskController");

const router = express.Router();

/**
 * @openapi
 * /api/tasks:
 *   get:
 *     summary: List the signed in user's tasks
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: find
 *         in: query
 *         description: Only return tasks whose title contains this text, case insensitive.
 *         schema:
 *           type: string
 *           example: task
 *     responses:
 *       200:
 *         description: A page of tasks plus a pagination object.
 *       401:
 *         description: No user is authenticated.
 *       404:
 *         description: No tasks found for user.
 *   post:
 *     summary: Create one task
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/csrfToken"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: "#/components/schemas/TaskInput"
 *     responses:
 *       201:
 *         description: Task created.
 *       400:
 *         description: Validation failed.
 *       401:
 *         description: No user is authenticated.
 */
router.get("/", index);
router.post("/", create);

/**
 * @openapi
 * /api/tasks/bulk:
 *   post:
 *     summary: Create many tasks at once
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - $ref: "#/components/parameters/csrfToken"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [tasks]
 *             properties:
 *               tasks:
 *                 type: array
 *                 items:
 *                   $ref: "#/components/schemas/TaskInput"
 *     responses:
 *       201:
 *         description: All tasks validated, then created together.
 *       400:
 *         description: Invalid request data or validation failed.
 *       401:
 *         description: No user is authenticated.
 */
router.post("/bulk", bulkCreate);

/**
 * @openapi
 * /api/tasks/{id}:
 *   get:
 *     summary: Get one task by id
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: The task.
 *       400:
 *         description: The task ID passed is not valid.
 *       401:
 *         description: No user is authenticated.
 *       404:
 *         description: The task was not found.
 *   patch:
 *     summary: Update one task
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *       - $ref: "#/components/parameters/csrfToken"
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 maxLength: 255
 *               isCompleted:
 *                 type: boolean
 *               priority:
 *                 type: string
 *                 enum: [low, medium, high]
 *     responses:
 *       200:
 *         description: Updated task.
 *       400:
 *         description: Validation failed or task ID is not valid.
 *       401:
 *         description: No user is authenticated.
 *       404:
 *         description: The task was not found.
 *   delete:
 *     summary: Delete one task
 *     tags: [Tasks]
 *     security:
 *       - cookieAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *       - $ref: "#/components/parameters/csrfToken"
 *     responses:
 *       200:
 *         description: Deleted task.
 *       400:
 *         description: The task ID passed is not valid.
 *       401:
 *         description: No user is authenticated.
 *       404:
 *         description: The task was not found.
 */
router.get("/:id", show);
router.patch("/:id", update);
router.delete("/:id", deleteTask);

module.exports = router;
