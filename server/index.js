require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const passport = require('passport');

// Import all routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const workspaceRoutes = require('./routes/workspaceRoutes');
const documentRoutes = require('./routes/documentRoutes');
const taskRoutes = require('./routes/taskRoutes');
const messageRoutes = require('./routes/messageRoutes');
const invitationRoutes = require('./routes/invitationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const boardRoutes = require('./routes/boardRoutes');
const columnRoutes = require('./routes/columnRoutes');
const fileRoutes = require('./routes/fileRoutes');
const path = require('path');
const uploadRoutes = require('./routes/uploadRoutes');

// Passport config
require('./config/passport')(passport);

// Connect to Database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});
app.set('socketio', io);
app.use(cors());
app.use(express.json());
app.use(passport.initialize());
app.use('/api/files', fileRoutes);
app.use('/api/uploads', uploadRoutes);

// Use all routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes); 
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api/columns', columnRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.get('/', (req, res) => {
  res.send('SyncSpace server is running!');
});

// Socket.IO Logic
io.on('connection', (socket) => {
  console.log('New client connected');

   socket.on('joinWorkspace', (workspaceId) => {
    socket.join(workspaceId);
    console.log(`Client ${socket.id} joined workspace ${workspaceId}`);
  });

  socket.on('leaveWorkspace', (workspaceId) => {
    socket.leave(workspaceId);
    console.log(`Client ${socket.id} left workspace ${workspaceId}`);
  });
  socket.on('join-document', (documentId) => {
    socket.join(documentId);
    console.log(`Client ${socket.id} joined document ${documentId}`);
  });

  socket.on('send-changes', (delta, documentId) => {
    socket.to(documentId).emit('receive-changes', delta);
  });

  socket.on('send-help-message', (message) => {
    socket.broadcast.emit('receive-help-message', message);
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});


const PORT = process.env.PORT || 5000;

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));