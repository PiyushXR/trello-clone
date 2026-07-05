const mongoose = require('mongoose');

const { Schema } = mongoose;

const boardSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Board title is required'],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: '',
    },
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
      index: true,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: 'User' }],
      default: [],
    },
    background: {
      type: String,
      default: '#0079BF', // default Trello-like blue
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    labels: {
      type: [
        {
          name: { type: String, trim: true, default: '' },
          color: { type: String, trim: true, default: '#61bd4f' },
        },
      ],
      default: [
        { name: '', color: '#61bd4f' },
        { name: '', color: '#f2d600' },
        { name: '', color: '#ff9f1a' },
        { name: '', color: '#eb5a46' },
        { name: '', color: '#c377e0' },
      ],
    },
  },
  { timestamps: true }
);

boardSchema.index({ members: 1 });

boardSchema.virtual('columns', {
  ref: 'Column',
  localField: '_id',
  foreignField: 'boardId',
});

boardSchema.set('toJSON', { virtuals: true });
boardSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Board', boardSchema);
