const connectDB = require('./connection');
const mongoose = require('mongoose');
const logger = require('../utils/logger');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const Board = require('../models/Board');
const Column = require('../models/Column');
const Task = require('../models/Task');
const { WORKSPACE_ROLES, TASK_PRIORITY } = require('../constants');

const seed = async () => {
  await connectDB();

  logger.info('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Workspace.deleteMany({}),
    Board.deleteMany({}),
    Column.deleteMany({}),
    Task.deleteMany({}),
  ]);

  logger.info('Creating demo user...');
  const user = await User.create({
    name: 'Demo User',
    email: 'demo@trelloclone.com',
    password: 'Password123',
    role: 'Admin',
  });

  logger.info('Creating workspace...');
  const workspace = await Workspace.create({
    title: 'My First Workspace',
    description: 'A demo workspace to get started',
    owner: user._id,
    members: [{ user: user._id, role: WORKSPACE_ROLES.OWNER }],
  });

  logger.info('Creating board...');
  const board = await Board.create({
    title: 'Product Roadmap',
    workspaceId: workspace._id,
    createdBy: user._id,
    members: [user._id],
  });

  logger.info('Creating columns...');
  const columns = await Column.insertMany([
    { title: 'To Do', boardId: board._id, order: 0 },
    { title: 'In Progress', boardId: board._id, order: 1 },
    { title: 'Done', boardId: board._id, order: 2 },
  ]);

  logger.info('Creating tasks...');
  await Task.insertMany([
    {
      title: 'Set up project repository',
      description: 'Initialize the repo with the base folder structure',
      columnId: columns[2]._id,
      boardId: board._id,
      order: 0,
      priority: TASK_PRIORITY.HIGH,
      isCompleted: true,
      createdBy: user._id,
    },
    {
      title: 'Design database schema',
      columnId: columns[1]._id,
      boardId: board._id,
      order: 0,
      priority: TASK_PRIORITY.MEDIUM,
      createdBy: user._id,
    },
    {
      title: 'Build authentication flow',
      columnId: columns[0]._id,
      boardId: board._id,
      order: 0,
      priority: TASK_PRIORITY.URGENT,
      createdBy: user._id,
    },
  ]);

  logger.info('Seed complete. Login with demo@trelloclone.com / Password123');
  await mongoose.connection.close();
  process.exit(0);
};

seed().catch((error) => {
  logger.error(`Seed failed: ${error.message}`);
  process.exit(1);
});
