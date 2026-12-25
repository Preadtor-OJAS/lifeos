import mongoose from 'mongoose';

const reminderSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: [true, 'Owner userId is required'],
      immutable: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Reminder title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    dateTime: {
      type: Date,
      required: [true, 'Date and time is required'],
    },
    category: {
      type: String,
      trim: true,
      default: 'Personal',
    },
    status: {
      type: String,
      enum: {
        values: ['upcoming', 'completed'],
        message: 'Status must be either upcoming or completed',
      },
      default: 'upcoming',
      lowercase: true,
      trim: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual helper for frontend compatibility
reminderSchema.virtual('completed').get(function () {
  return this.status === 'completed';
});

// Indexes for per-user query filters
reminderSchema.index({ userId: 1, status: 1, dateTime: 1 });

const Reminder = mongoose.model('Reminder', reminderSchema);

export default Reminder;

