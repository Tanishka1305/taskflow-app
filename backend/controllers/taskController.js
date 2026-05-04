const { Task, User, Project, ProjectMember } = require('../models');
const { Op } = require('sequelize');
const getAllTasks = async (req, res) => {
  try {
    const { project_id, status, priority } = req.query;
    const where = {};

    if (project_id) where.project_id = project_id;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (req.user.role === 'member') {
      where.assigned_to = req.user.id;
    }

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: err.message });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, project_id, assigned_to, priority, due_date } = req.body;

    const project = await Project.findByPk(project_id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (assigned_to) {
      const isMember = await ProjectMember.findOne({
        where: { project_id, user_id: assigned_to },
      });
      if (!isMember) {
        return res.status(400).json({ message: 'Assigned user is not a member of this project' });
      }
    }

    const task = await Task.create({
      title,
      description,
      project_id,
      assigned_to: assigned_to || null,
      priority: priority || 'medium',
      due_date: due_date || null,
      created_by: req.user.id,
      status: 'todo',
    });

    const fullTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
    });

    res.status(201).json({ message: 'Task created', task: fullTask });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create task', error: err.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ task });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch task', error: err.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role === 'member') {
      if (task.assigned_to !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized to update this task' });
      }
      const { status } = req.body;
      await task.update({ status });
      return res.json({ message: 'Task status updated', task });
    }
    const { title, description, status, priority, due_date, assigned_to } = req.body;
    await task.update({ title, description, status, priority, due_date, assigned_to });

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
    });

    res.json({ message: 'Task updated', task: updatedTask });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update task', error: err.message });
  }
};
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin' && task.created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this task' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete task', error: err.message });
  }
};
const getOverdueTasks = async (req, res) => {
  try {
    const where = {
      due_date: { [Op.lt]: new Date() },
      status: { [Op.ne]: 'done' },
    };

    if (req.user.role === 'member') {
      where.assigned_to = req.user.id;
    }

    const tasks = await Task.findAll({
      where,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['due_date', 'ASC']],
    });

    res.json({ tasks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch overdue tasks', error: err.message });
  }
};

module.exports = {
  getAllTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  getOverdueTasks,
};