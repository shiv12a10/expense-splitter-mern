import React, { useState } from 'react';
import { expenseAPI } from '../../services/api';

export default function ExpenseForm({ roomId, members, onExpenseAdded }) {
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    category: 'Food',
    splitAmong: members.map(m => m._id)
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleMemberToggle = (memberId) => {
    setFormData(prev => ({
      ...prev,
      splitAmong: prev.splitAmong.includes(memberId)
        ? prev.splitAmong.filter(id => id !== memberId)
        : [...prev.splitAmong, memberId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      if (!formData.description.trim()) {
        setError('Description is required');
        return;
      }
      if (!formData.amount || formData.amount <= 0) {
        setError('Amount must be greater than 0');
        return;
      }
      if (formData.splitAmong.length === 0) {
        setError('Select at least one person to split');
        return;
      }

      setLoading(true);
      await expenseAPI.createExpense({
        roomId,
        ...formData,
        amount: parseFloat(formData.amount)
      });
      
      setFormData({
        description: '',
        amount: '',
        category: 'Food',
        splitAmong: members.map(m => m._id)
      });
      
      if (onExpenseAdded) onExpenseAdded();
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating expense');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">💳 Add Expense</h3>
      {error && <div className="text-red-500 mb-4 text-sm bg-red-50 p-3 rounded">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="description"
          placeholder="Description (e.g., Dinner)"
          value={formData.description}
          onChange={handleChange}
          className="w-full border p-3 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
          required
        />
        <input
          type="number"
          name="amount"
          placeholder="Amount (₹)"
          value={formData.amount}
          onChange={handleChange}
          step="0.01"
          className="w-full border p-3 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
          required
        />
        <select
          name="category"
          value={formData.category}
          onChange={handleChange}
          className="w-full border p-3 mb-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          <option>Food</option>
          <option>Transport</option>
          <option>Accommodation</option>
          <option>Entertainment</option>
          <option>Shopping</option>
          <option>General</option>
        </select>
        <div className="mb-4">
          <p className="font-semibold mb-3 text-gray-700">Split Among:</p>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {members.map(member => (
              <label key={member._id} className="flex items-center p-2 hover:bg-gray-50 rounded">
                <input
                  type="checkbox"
                  checked={formData.splitAmong.includes(member._id)}
                  onChange={() => handleMemberToggle(member._id)}
                  className="mr-3 w-4 h-4 accent-blue-600"
                />
                <span className="text-gray-700 font-semibold">{member.name}</span>
              </label>
            ))}
          </div>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded hover:bg-blue-700 font-bold disabled:bg-gray-400"
        >
          {loading ? 'Adding...' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
}