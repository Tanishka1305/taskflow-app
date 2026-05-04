const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  getOverdueTasks,
} = require('../controllers/taskController');
const { authenticate, isAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);


router.get('/overdue', getOverdueTasks);


router.get('/', getAllTasks);


router.post(
  '/',
  isAdmin,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('project_id').notEmpty().withMessage('Project ID is required'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium or high'),
    body('status')
      .optional()
      .isIn(['todo', 'in_progress', 'done'])
      .withMessage('Invalid status'),
    body('due_date')
      .optional()
      .isDate()
      .withMessage('Invalid date format'),
  ],
  validate,
  createTask
);


router.get('/:id', getTaskById);


router.put(
  '/:id',
  [
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('priority')
      .optional()
      .isIn(['low', 'medium', 'high'])
      .withMessage('Priority must be low, medium or high'),
    body('status')
      .optional()
      .isIn(['todo', 'in_progress', 'done'])
      .withMessage('Invalid status'),
    body('due_date')
      .optional()
      .isDate()
      .withMessage('Invalid date format'),
  ],
  validate,
  updateTask
);


router.delete('/:id', isAdmin, deleteTask);

module.exports = router;