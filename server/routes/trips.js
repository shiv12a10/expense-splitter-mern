import express from 'express';
import Trip from '../models/Trip.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    const trip = new Trip({
      name,
      description,
      createdBy: req.userId,
      members: [req.userId, ...members]
    });
    await trip.save();
    await trip.populate('members', 'name email');
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    const trips = await Trip.find({ members: req.userId })
      .populate('members', 'name email')
      .populate('createdBy', 'name email');
    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:tripId', auth, async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.tripId)
      .populate('members', 'name email')
      .populate('createdBy', 'name email');
    if (!trip) return res.status(404).json({ message: 'Trip not found' });
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/:tripId/members', auth, async (req, res) => {
  try {
    const { userId } = req.body;
    const trip = await Trip.findByIdAndUpdate(
      req.params.tripId,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate('members', 'name email');
    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;