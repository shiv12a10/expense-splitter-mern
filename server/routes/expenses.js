import express from 'express';
import Expense from '../models/Expense.js';
import Room from '../models/Room.js';
import User from '../models/User.js';
import auth from '../middleware/auth.js';

const router = express.Router();

// Create expense in a room
router.post('/', auth, async (req, res) => {
  try {
    const { roomId, description, amount, category, splitAmong } = req.body;

    if (!roomId || !description || !amount || !splitAmong || splitAmong.length === 0) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if room exists and user is member
    const room = await Room.findOne({ roomId, isActive: true });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isMember = room.members.some(m => m.userId.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this room' });
    }

    const user = await User.findById(req.userId);
    const splitAmount = amount / splitAmong.length;

    // Get split member names
    const splitDetails = await Promise.all(
      splitAmong.map(async (userId) => {
        const splitUser = await User.findById(userId);
        return {
          userId,
          userName: splitUser?.name || 'Unknown',
          share: splitAmount
        };
      })
    );

    const expense = new Expense({
      room: room._id,
      description,
      amount,
      paidBy: req.userId,
      paidByName: user.name,
      category,
      splitAmong: splitDetails
    });

    await expense.save();
    room.expenses.push(expense._id);
    room.updatedAt = new Date();
    await room.save();

    await expense.populate('paidBy', 'name email');

    res.json({ expense, message: 'Expense added successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all expenses in a room
router.get('/room/:roomId', auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId, isActive: true });
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isMember = room.members.some(m => m.userId.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this room' });
    }

    const expenses = await Expense.find({ room: room._id })
      .populate('paidBy', 'name email')
      .sort({ date: -1 });

    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Calculate settlements in room
router.get('/room/:roomId/settlements', auth, async (req, res) => {
  try {
    const { roomId } = req.params;

    const room = await Room.findOne({ roomId, isActive: true })
      .populate('members.userId');
    
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    const isMember = room.members.some(m => m.userId._id.toString() === req.userId);
    if (!isMember) {
      return res.status(403).json({ message: 'You are not a member of this room' });
    }

    const expenses = await Expense.find({ room: room._id }).populate('paidBy');

    const balances = {};
    
    // Initialize balances for all members
    room.members.forEach(member => {
      balances[member.userId._id.toString()] = {
        name: member.userId.name,
        balance: 0
      };
    });

    // Calculate balances
    expenses.forEach(expense => {
      const payerId = expense.paidBy._id.toString();
      balances[payerId].balance += expense.amount;

      expense.splitAmong.forEach(split => {
        const userId = split.userId.toString();
        if (balances[userId]) {
          balances[userId].balance -= split.share;
        }
      });
    });

    // Calculate settlements
    const settlements = [];
    const creditors = Object.entries(balances).filter(([_, b]) => b.balance > 0);
    const debtors = Object.entries(balances).filter(([_, b]) => b.balance < 0);

    creditors.forEach(([creditorId, creditorData]) => {
      let remaining = creditorData.balance;
      
      debtors.forEach(([debtorId, debtorData]) => {
        if (remaining <= 0) return;
        
        const debt = Math.abs(debtorData.balance);
        const settleAmount = Math.min(remaining, debt);
        
        if (settleAmount > 0) {
          settlements.push({
            from: debtorId,
            fromName: debtorData.name,
            to: creditorId,
            toName: creditorData.name,
            amount: parseFloat(settleAmount.toFixed(2))
          });
          
          remaining -= settleAmount;
        }
      });
    });

    res.json({ balances, settlements, totalExpense: expenses.reduce((sum, e) => sum + e.amount, 0) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete expense
router.delete('/:expenseId', auth, async (req, res) => {
  try {
    const { expenseId } = req.params;

    const expense = await Expense.findById(expenseId);
    
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check if user is the one who created it
    if (expense.paidBy.toString() !== req.userId) {
      return res.status(403).json({ message: 'You can only delete your own expenses' });
    }

    await Expense.findByIdAndDelete(expenseId);
    
    // Remove from room
    await Room.findByIdAndUpdate(
      expense.room,
      { $pull: { expenses: expenseId } }
    );

    res.json({ message: 'Expense deleted successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;