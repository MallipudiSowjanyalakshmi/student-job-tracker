import mongoose from 'mongoose';

const jobApplicationSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
      index: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    location: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    applicationDate: {
      type: Date,
      required: true,
    },
    salary: {
      type: Number,
      min: 0,
      default: null,
    },
    jobLink: {
      type: String,
      trim: true,
      maxlength: 2048,
      default: '',
    },
    status: {
      type: String,
      enum: ['Applied', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
      required: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: 3000,
      default: '',
    },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ student: 1, applicationDate: -1 });

const JobApplication = mongoose.model('JobApplication', jobApplicationSchema);

export default JobApplication;
