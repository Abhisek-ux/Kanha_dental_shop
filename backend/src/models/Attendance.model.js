import mongoose from 'mongoose';

const attendanceSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:      { type: String, required: true },  // YYYY-MM-DD
  checkIn:   { type: String, default: null },   // HH:MM
  checkOut:  { type: String, default: null },
  status: {
    type: String,
    enum: ['present', 'late', 'absent', 'half_day', 'holiday'],
    default: 'present',
  },
  notes:     { type: String, default: '' },
  markedBy:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // if admin marks manually
}, { timestamps: true });

// One record per user per day
attendanceSchema.index({ user: 1, date: 1 }, { unique: true });

export default mongoose.model('Attendance', attendanceSchema);
