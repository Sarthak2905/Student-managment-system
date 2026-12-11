// models/Counter.js
// Small helper collection used to generate sequential Student IDs safely.
const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true }, // name of the counter, e.g. "student"
  seq: { type: Number, default: 0 },
});

module.exports = mongoose.model('Counter', counterSchema);
