import React, { useEffect, useState } from 'react';
import { expenseAPI } from '../../services/api';

export default function Settlement({ roomId, members }) {
  const [balances, setBalances] = useState({});
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalExpense, setTotalExpense] = useState(0);

  useEffect(() => {
    fetchSettlements();
  }, [roomId]);

  const fetchSettlements = async () => {
    try {
      const { data } = await expenseAPI.getSettlements(roomId);
      setBalances(data.balances);
      setSettlements(data.settlements);
      setTotalExpense(data.totalExpense);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching settlements:', error);
      setLoading(false);
    }
  };

  if (loading) return <div className="text-center py-12">Loading settlements...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Balance Summary */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">💰 Balance Summary</h3>
        <div className="bg-blue-50 p-4 rounded-lg mb-4 border-l-4 border-blue-600">
          <p className="text-gray-600 text-sm">Total Expenses</p>
          <p className="text-3xl font-bold text-blue-600">₹{totalExpense.toFixed(2)}</p>
        </div>
        <div className="space-y-3">
          {Object.entries(balances).map(([memberId, data]) => (
            <div key={memberId} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border-l-4 border-gray-300">
              <span className="font-semibold text-gray-800">{data.name}</span>
              <span className={`text-lg font-bold px-4 py-2 rounded ${
                data.balance > 0 ? 'bg-green-100 text-green-700' : 
                data.balance < 0 ? 'bg-red-100 text-red-700' : 
                'bg-gray-100 text-gray-700'
              }`}>
                {data.balance > 0 ? '+' : ''} ₹{Math.abs(data.balance).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Settlement Instructions */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">🤝 Who Pays Who</h3>
        <div className="space-y-3">
          {settlements.length > 0 ? (
            settlements.map((settlement, idx) => (
              <div key={idx} className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border-l-4 border-blue-600">
                <p className="font-semibold text-gray-800 mb-1">
                  {settlement.fromName} → {settlement.toName}
                </p>
                <p className="text-2xl font-bold text-blue-600">₹{settlement.amount.toFixed(2)}</p>
              </div>
            ))
          ) : (
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-600">
              <p className="text-green-700 font-semibold text-lg">✅ All Settled!</p>
              <p className="text-sm text-green-600">No payments needed. Everyone is even!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}