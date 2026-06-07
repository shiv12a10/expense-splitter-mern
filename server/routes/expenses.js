import express from 'express';
import Expense from '../models/Expense.js';
import Trip from '../models/Trip.js';
import auth from '../middleware/auth.js';

const router = express.Router();

router.post('/', auth, async (req, res) => {
  try {
    const { trip, description, amount, category, splitAmong } = req.body;

    const splitAmount = amount / splitAmong.length;
    const splitDetails = splitAmong.map(userId => ({
      user: userId,
      amount: splitAmount
    }));

    const expense = new Expense({
      trip,
      description,
      amount,
      paidBy: req.userId,
      category,
      splitAmong: splitDetails
    });

    await expense.save();
    await expense.populate('paidBy', 'name email');
    await expense.populate('splitAmong.user', 'name email');

    res.json(expense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/trip/:tripId', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ trip: req.params.tripId })
      .populate('paidBy', 'name email')
      .populate('splitAmong.user', 'name email');
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/trip/:tripId/settlements', auth, async (req, res) => {
  try {
    const expenses = await Expense.find({ trip: req.params.tripId })
      .populate('paidBy')
      .populate('splitAmong.user');

    const balances = {};
    const trip = await Trip.findById(req.params.tripId).populate('members');

    trip.members.forEach(member => {
      balances[member._id.toString()] = 0;
    });

    expenses.forEach(expense => {
      const payerId = expense.paidBy._id.toString();
      balances[payerId] += expense.amount;

      expense.splitAmong.forEach(split => {
        const userId = split.user._id.toString();
        balances[userId] -= split.amount;
      });
    });

    const settlements = [];
    const positiveBalances = Object.entries(balances).filter(([_, bal]) => bal > 0);
    const negativeBalances = Object.entries(balances).filter(([_, bal]) => bal < 0);

    positiveBalances.forEach(([creditor, amount]) => {
      negativeBalances.forEach(([debtor, debt]) => {
        const settleAmount = Math.min(amount, Math.abs(debt));
        if (settleAmount > 0) {
          settlements.push({
            from: debtor,
            to: creditor,
            amount: settleAmount
          });
        }
      });
    });

    res.json({ balances, settlements });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;