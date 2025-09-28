const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  user: { // The user who will receive the notification
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
   type: {
      type: String,
      required: true,
      enum: ['mention', 'comment', 'document_update', 'system_alert', 'invitation'], // <-- TYPE ADDED
    },
  message: {
    type: String,
    required: true,
  },
  link: { // A URL to the relevant item (e.g., /workspace/123)
    type: String,
    required: true,
  },
   isRead: {
      type: Boolean,
      required: true,
      default: false,
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    }
  },{ timestamps: true });
const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);

module.exports = Notification;