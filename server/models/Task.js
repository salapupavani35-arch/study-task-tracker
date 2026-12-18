const mongoose = require('mongoose');
const taskSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
  subject: { type: String, required: [true, 'Subject is required'], trim: true, maxlength: 60 },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  dueDate: { type: Date },
  completed: { type: Boolean, default: false }
}, { timestamps: true });
module.exports = mongoose.model('Task', taskSchema);
