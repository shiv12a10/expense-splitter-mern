import React, { useEffect, useState } from 'react';
import { expenseAPI } from '../../services/api';

export default function Settlement({ tripId, trip }) {
  const [balances, setBalances] = useState({});
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettlements();
  }, [tripId]);

  const fetchSettlements = async () => {
    try {
      const { data } = await expenseAPI.getSettlements(tripId);
      setBalances(data.balances);
      setSettlements(data.settlements);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching settlements:', error);
      setLoading(false);
    }
  };

  const getMemberName = (memberId) => {
    return trip.members.find(m => m._id === memberId)?.name || 'Unknown';
  };

  if (loading) return <div className="text-center py-12">Loading settlements...</div>;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">💰 Balance Summary</h3>
        <div className="space-y-3">
          {Object.entries(balances).map(([memberId, balance]) => (
            <div key={memberId} className="flex justify-between items-center p-4 bg-gray-50 rounded-lg border-l-4 border-gray-300">
              <span className="font-semibold text-gray-800">{getMemberName(memberId)}</span>
              <span className={`text-lg font-bold px-3 py-1 rounded ${
                balance > 0 ? 'bg-green-100 text-green-700' : 
                balance < 0 ? 'bg-red-100 text-red-700' : 
                'bg-gray-100 text-gray-700'
              }`}>
                {balance > 0 ? '+' : ''} ₹{Math.abs(balance).toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">🤝 Settlement Instructions</h3>
        <div className="space-y-3">
          {settlements.length > 0 ? (
            settlements.map((settlement, idx) => (
              <div key={idx} className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-600">
                <p className="font-semibold text-gray-800">
                  {getMemberName(settlement.from)} → {getMemberName(settlement.to)}
                </p>
                <p className="text-lg font-bold text-blue-600 mt-1">₹{settlement.amount.toFixed(2)}</p>
              </div>
            ))
          ) : (
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-600">
              <p className="text-green-700 font-semibold">✅ No settlements needed!</p>
              <p className="text-sm text-green-600">All expenses are already settled.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}