const { Task, Project, User, ProjectMember } = require('../models');
const { Op } = require('sequelize');
const getDashboard = async (req, res) => {
  try {
    const userId = req.user.id;
    const isAdmin = req.user.role === 'admin';
    const taskWhere = isAdmin ? {} : { assigned_to: userId };

    const totalTasks = await Task.count({ where: taskWhere });
    const todoTasks = await Task.count({ where: { ...taskWhere, status: 'todo' } });
    const inProgressTasks = await Task.count({ where: { ...taskWhere, status: 'in_progress' } });
    const doneTasks = await Task.count({ where: { ...taskWhere, status: 'done' } });
    const overdueTasks = await Task.findAll({
      where: {
        ...taskWhere,
        due_date: { [Op.lt]: new Date() },
        status: { [Op.ne]: 'done' },
      },
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['due_date', 'ASC']],
      limit: 5,
    });
    let totalProjects;
    if (isAdmin) {
      totalProjects = await Project.count();
    } else {
      totalProjects = await ProjectMember.count({ where: { user_id: userId } });
    }
    const recentTasks = await Task.findAll({
      where: taskWhere,
      include: [
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: Project, as: 'project', attributes: ['id', 'name'] },
      ],
      order: [['createdAt', 'DESC']],
      limit: 5,
    });

    let totalMembers = null;
    if (isAdmin) {
      totalMembers = await User.count();
    }

    res.json({
      stats: {
        totalTasks,
        todoTasks,
        inProgressTasks,
        doneTasks,
        totalProjects,
        totalMembers,
      },
      overdueTasks,
      recentTasks,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch dashboard', error: err.message });
  }
};

module.exports = { getDashboard };