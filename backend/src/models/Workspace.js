const mongoose = require('mongoose');
const { WORKSPACE_ROLES } = require('../constants');

const { Schema } = mongoose;

const workspaceMemberSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: Object.values(WORKSPACE_ROLES),
      default: WORKSPACE_ROLES.MEMBER,
    },
  },
  { _id: false }
);

const workspaceSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Workspace title is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    members: {
      type: [workspaceMemberSchema],
      default: [],
    },
  },
  { timestamps: true }
);

workspaceSchema.index({ 'members.user': 1 });

// Virtual populate for boards belonging to this workspace
workspaceSchema.virtual('boards', {
  ref: 'Board',
  localField: '_id',
  foreignField: 'workspaceId',
});

workspaceSchema.set('toJSON', { virtuals: true });
workspaceSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Workspace', workspaceSchema);
