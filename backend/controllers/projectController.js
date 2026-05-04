const { Project, ProjectMember, User, Task } = require('../models');
const getAllProjects = async (req, res) => {
  try {
    const userId = req.user.id;
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.findAll({
        include: [
          { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
          {
            model: ProjectMember,
            as: 'members',
            include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
          },
        ],
      });
    } else {
      const memberships = await ProjectMember.findAll({ where: { user_id: userId } });
      const projectIds = memberships.map((m) => m.project_id);

      projects = await Project.findAll({
        where: { id: projectIds },
        include: [
          { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
          {
            model: ProjectMember,
            as: 'members',
            include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
          },
        ],
      });
    }

    res.json({ projects });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch projects', error: err.message });
  }
};

const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    const project = await Project.create({
      name,
      description,
      owner_id: req.user.id,
    });

    await ProjectMember.create({
      project_id: project.id,
      user_id: req.user.id,
      role: 'admin',
    });

    res.status(201).json({ message: 'Project created', project });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create project', error: err.message });
  }
};
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        {
          model: ProjectMember,
          as: 'members',
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email', 'role'] }],
        },
        {
          model: Task,
          as: 'tasks',
          include: [
            { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] },
          ],
        },
      ],
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json({ project });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch project', error: err.message });
  }
};
const updateProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { name, description } = req.body;
    await project.update({ name, description });

    res.json({ message: 'Project updated', project });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update project', error: err.message });
  }
};
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await project.destroy();
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete project', error: err.message });
  }
};
const addMember = async (req, res) => {
  try {
    const { email, role } = req.body;
    const project = await Project.findByPk(req.params.id);

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    const existing = await ProjectMember.findOne({
      where: { project_id: project.id, user_id: user.id },
    });

    if (existing) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    await ProjectMember.create({
      project_id: project.id,
      user_id: user.id,
      role: role || 'member',
    });

    res.status(201).json({ message: 'Member added successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to add member', error: err.message });
  }
};
const removeMember = async (req, res) => {
  try {
    const member = await ProjectMember.findOne({
      where: { project_id: req.params.id, user_id: req.params.userId },
    });

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    await member.destroy();
    res.json({ message: 'Member removed successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to remove member', error: err.message });
  }
};

module.exports = {
  getAllProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};