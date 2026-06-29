const mongoose = require('mongoose');

const passwordSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
  },
  encryptedPassword: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    default: "Untitled Password"
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Password', passwordSchema);