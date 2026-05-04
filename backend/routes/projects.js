const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getAllProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { authenticate, isAdmin } = require('../middleware/auth');
const validate = require('../middleware/validate');

router.use(authenticate);


router.get('/', getAllProjects);


router.post(
  '/',
  isAdmin,
  [
    body('name').notEmpty().withMessage('Project name is required'),
    body('description').optional(),
  ],
  validate,
  createProject
);


router.get('/:id', getProjectById);


router.put(
  '/:id',
  isAdmin,
  [
    body('name').notEmpty().withMessage('Project name is required'),
    body('description').optional(),
  ],
  validate,
  updateProject
);


router.delete('/:id', isAdmin, deleteProject);


router.post(
  '/:id/members',
  isAdmin,
  [
    body('email').isEmail().withMessage('Valid email is required'),
    body('role')
      .optional()
      .isIn(['admin', 'member'])
      .withMessage('Role must be admin or member'),
  ],
  validate,
  addMember
);

router.delete('/:id/members/:userId', isAdmin, removeMember);

module.exports = router;