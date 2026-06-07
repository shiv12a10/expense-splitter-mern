import React, { useEffect, useState } from 'react';
import { expenseAPI } from '../../services/api';

export default function ExpenseList({ tripId }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpenses();
    const interval = setInterval(fetchExpenses, 5000);
    return () => clearInterval(interval);
  }, [tripId]);

  const fetchExpenses = async () => {
    try {
      const { data } = await expenseAPI.getExpenses(tripId);
      setExpenses(data.sort((a, b) => new Date(b.date) - new Date(a.date)));
      setLoading(false);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      setLoading(false);
    }
  };

  const categories = {
    'Food': '🍽️',
    'Transport': '🚕',
    'Accommodation': '🏨',
    'Entertainment': '🎬',
    'Shopping': '🛍️',
    'General': '💰'
  };

  if (loading) return <div className="text-center">Loading expenses...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">📋 Expenses</h3>
      <div className="space-y-4">
        {expenses.map(expense => (
          <div key={expense._id} className="border-l-4 border-blue-600 pl-4 py-3 hover:bg-gray-50 rounded">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <p className="font-semibold text-gray-800">{categories[expense.category] || '💰'} {expense.description}</p>
                <p className="text-sm text-gray-600">Paid by: <span className="font-bold">{expense.paidBy.name}</span></p>
                <p className="text-xs text-gray-500">Split among {expense.splitAmong.length} people</p>
              </div>
              <span className="text-lg font-bold text-green-600">₹{expense.amount.toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
      {expenses.length === 0 && <p className="text-gray-500 text-center py-8">No expenses yet</p>}
    </div>
  );
}