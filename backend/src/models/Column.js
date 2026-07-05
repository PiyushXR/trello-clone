const mongoose = require('mongoose');

const { Schema } = mongoose;

const columnSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Column title is required'],
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    boardId: {
      type: Schema.Types.ObjectId,
      ref: 'Board',
      required: true,
      index: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

columnSchema.index({ boardId: 1, order: 1 });

columnSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'columnId',
});

columnSchema.set('toJSON', { virtuals: true });
columnSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Column', columnSchema);
