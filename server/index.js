require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');
const tasksRouter = require('./routes/tasks');

const app = express();
app.use(cors());
app.use(express.json());
app.use('/api/tasks', tasksRouter);
app.get('/api/health', (req, res) => res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'mongodb' : 'memory-fallback' }));
app.use(express.static(path.join(__dirname, '..', 'client', 'dist')));
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(err.name === 'ValidationError' ? 400 : 500).json({ error: err.message || 'Server error' });
});

async function start() {
  if (process.env.MONGO_URI) {
    try { await mongoose.connect(process.env.MONGO_URI); console.log('MongoDB connected'); }
    catch (e) { console.warn('MongoDB connection failed, using memory fallback:', e.message); }
  } else console.warn('MONGO_URI not set, using memory fallback for local demo');
  const port = process.env.PORT || 5000;
  return app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
}
if (require.main === module) start();
module.exports = { app, start };
