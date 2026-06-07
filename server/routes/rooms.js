import express from 'express';
import crypto from 'crypto';
import Room from '../models/Room.js';
import Expense from '../models/Expense.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Generate unique room ID
const generateRoomId = () => {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
};

// Create a new room
router.post('/create', auth, async (req, res) => {
  try {
    const { name, description } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Room name is required' });
    }

    let roomId;
    let existingRoom = true;
    
    // Generate unique room ID
    while (existingRoom) {
      roomId = generateRoomId();
      existingRoom = await Room.findOne({ roomId });
    }

    const user = await User.findById(req.userId);
    
    const room = new Room({
      roomId,
      name,
      description,
      createdBy: req.userId,
      members: [{ userId: req.userId }]
    });

    await room.save();
    await room.populate('members.userId', 'name email');
    await room.populate('createdBy', 'name email');

    res.json({ 
      room,
      message: 'Room created successfully! Share the room ID with others.' 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Join a room using room ID
router.post('/join', auth, async (req, res) => {
  try {
    const { roomId } = req.body;
    
    if (!roomId) {
      return res.status(400).json({ message: 'Room ID is required' });
    }

    const room = await Room.findOne({ roomId, isActive: true });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found or inactive' });
    }

    // Check if user already in room
    const isMember = room.members.some(m => m.userId.toString() === req.userId);
    if (isMember) {
      return res.status(400).json({ message: 'You are already in this room' });
    }

    // Add user to room
    room.members.push({ userId: req.userId });
    room.updatedAt = new Date();
    await room.save();

    await room.populate('members.userId', 'name email');
    await room.populate('createdBy', 'name email');
    await room.populate('expenses');

    res.json({ room, message: 'Successfully joined the room!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get room details by room ID
router.get('/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const room = await Room.findOne({ roomId, isActive: true })
      .populate('members.userId', 'name email')
      .populate('createdBy', 'name email')
      .populate('expenses');

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Check if user is a member
    const isMember = room.members.some(m => m.userId._id.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this room' });
    }

    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all rooms for logged-in user
router.get('/', auth, async (req, res) => {
  try {
    const rooms = await Room.find({ 'members.userId': req.userId, isActive: true })
      .populate('members.userId', 'name email')
      .populate('createdBy', 'name email')
      .sort({ updatedAt: -1 });

    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete/Leave room
router.post('/:roomId/leave', auth, async (req, res) => {
  try {
    const { roomId } = req.params;
    
    const room = await Room.findOne({ roomId });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    // Remove user from members
    room.members = room.members.filter(m => m.userId.toString() !== req.userId);

    // If no members left, mark as inactive
    if (room.members.length === 0) {
      room.isActive = false;
    }

    await room.save();
    res.json({ message: 'You have left the room' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;