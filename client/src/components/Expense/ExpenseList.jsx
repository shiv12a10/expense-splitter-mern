import React, { useEffect, useState } from 'react';
import { expenseAPI } from '../../services/api';

export default function ExpenseList({ roomId }) {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpenses();
    const interval = setInterval(fetchExpenses, 3000);
    return () => clearInterval(interval);
  }, [roomId]);

  const fetchExpenses = async () => {
    try {
      const { data } = await expenseAPI.getExpenses(roomId);
      setExpenses(data);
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

  const handleDelete = async (expenseId) => {
    if (window.confirm('Delete this expense?')) {
      try {
        await expenseAPI.deleteExpense(expenseId);
        fetchExpenses();
      } catch (error) {
        console.error('Error deleting expense:', error);
      }
    }
  };

  if (loading) return <div className="text-center">Loading expenses...</div>;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">📋 All Expenses</h3>
      <div className="space-y-4">
        {expenses.map(expense => (
          <div key={expense._id} className="border-l-4 border-blue-600 pl-4 py-3 hover:bg-gray-50 rounded flex justify-between items-start">
            <div className="flex-1">
              <p className="font-semibold text-gray-800">
                {categories[expense.category] || '💰'} {expense.description}
              </p>
              <p className="text-sm text-gray-600">Paid by: <span className="font-bold">{expense.paidByName}</span></p>
              <p className="text-xs text-gray-500">Split among {expense.splitAmong.length} people</p>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-lg font-bold text-green-600">₹{expense.amount.toFixed(2)}</span>
              <button
                onClick={() => handleDelete(expense._id)}
                className="text-red-500 hover:text-red-700 font-bold"
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
      {expenses.length === 0 && <p className="text-gray-500 text-center py-8">No expenses yet</p>}
    </div>
  );
}