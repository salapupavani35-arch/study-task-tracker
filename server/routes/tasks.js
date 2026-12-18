const express = require('express');
const mongoose = require('mongoose');
const Task = require('../models/Task');
const router = express.Router();

// Fallback store is used only when MongoDB is not configured/reachable,
// so the UI can still be demonstrated locally. With MONGO_URI set,
// every route below uses MongoDB through Mongoose.
let memoryTasks = [];
let nextId = 1;
const useDb = () => mongoose.connection.readyState === 1;

function validate(body) {
  if (!body.title || !String(body.title).trim()) return 'Title is required';
  if (!body.subject || !String(body.subject).trim()) return 'Subject is required';
  if (body.priority && !['Low','Medium','High'].includes(body.priority)) return 'Priority must be Low, Medium or High';
  if (body.dueDate && Number.isNaN(Date.parse(body.dueDate))) return 'Due date is invalid';
  return null;
}

router.get('/', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.completed !== undefined) filter.completed = req.query.completed === 'true';
    if (req.query.priority) filter.priority = req.query.priority;
    if (useDb()) return res.json(await Task.find(filter).sort({ createdAt: -1 }));
    let rows = memoryTasks.filter(t =>
      (filter.completed === undefined || t.completed === filter.completed) &&
      (!filter.priority || t.priority === filter.priority));
    res.json(rows);
  } catch (e) { next(e); }
});

router.post('/', async (req, res, next) => {
  try {
    const error = validate(req.body);
    if (error) return res.status(400).json({ error });
    const data = { title: req.body.title.trim(), subject: req.body.subject.trim(),
      priority: req.body.priority || 'Medium', dueDate: req.body.dueDate || null, completed: false };
    if (useDb()) return res.status(201).json(await Task.create(data));
    const task = { _id: String(nextId++), ...data, createdAt: new Date().toISOString() };
    memoryTasks.unshift(task);
    res.status(201).json(task);
  } catch (e) { next(e); }
});

router.put('/:id', async (req, res, next) => {
  try {
    const error = validate({ title: 'x', subject: 'x', ...req.body });
    if (error) return res.status(400).json({ error });
    if (useDb()) {
      const task = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
      if (!task) return res.status(404).json({ error: 'Task not found' });
      return res.json(task);
    }
    const task = memoryTasks.find(t => t._id === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    Object.assign(task, req.body);
    res.json(task);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (useDb()) {
      const task = await Task.findByIdAndDelete(req.params.id);
      if (!task) return res.status(404).json({ error: 'Task not found' });
    } else {
      const before = memoryTasks.length;
      memoryTasks = memoryTasks.filter(t => t._id !== req.params.id);
      if (memoryTasks.length === before) return res.status(404).json({ error: 'Task not found' });
    }
    res.json({ message: 'Task deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
