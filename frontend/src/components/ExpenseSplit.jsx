import { useState, useEffect } from 'react';

const ExpenseSplit = ({ expense, onSave, onCancel }) => {
  const [participants, setParticipants] = useState([]);
  const [newParticipant, setNewParticipant] = useState('');
  const [splitType, setSplitType] = useState('equal'); // 'equal' or 'custom'

  // Initialize participants based on existing split data or default
  useEffect(() => {
    if (expense.participants && expense.participants.length > 0) {
      setParticipants(expense.participants);
      setSplitType(expense.splitType || 'equal');
    } else {
      setParticipants([
        { id: 1, name: expense.paidBy, amount: expense.amount, isPayer: true }
      ]);
    }
  }, [expense]);

  const addParticipant = () => {
    if (newParticipant.trim() && !participants.find(p => p.name === newParticipant.trim())) {
      const newId = Math.max(...participants.map(p => p.id)) + 1;
      setParticipants([...participants, {
        id: newId,
        name: newParticipant.trim(),
        amount: 0,
        isPayer: false
      }]);
      setNewParticipant('');
    }
  };

  const removeParticipant = (id) => {
    if (participants.length > 1) {
      setParticipants(participants.filter(p => p.id !== id));
    }
  };

  const updateParticipantAmount = (id, amount) => {
    setParticipants(participants.map(p => 
      p.id === id ? { ...p, amount: parseFloat(amount) || 0 } : p
    ));
  };

  const splitEqually = () => {
    const equalAmount = expense.amount / participants.length;
    setParticipants(participants.map(p => ({ ...p, amount: equalAmount })));
  };

  const handleSave = () => {
    const totalSplit = participants.reduce((sum, p) => sum + p.amount, 0);
    if (Math.abs(totalSplit - expense.amount) < 0.01) {
      onSave({
        ...expense,
        participants: participants,
        splitType: splitType
      });
    } else {
      alert('Total split amount must equal the expense amount');
    }
  };

  const totalSplit = participants.reduce((sum, p) => sum + p.amount, 0);
  const difference = expense.amount - totalSplit;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex justify-between items-center mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
              {expense.isSplit ? 'Update Split' : 'Split Expense'}
            </h2>
            <button
              onClick={onCancel}
              className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 p-1"
            >
              <svg className="h-5 w-5 sm:h-6 sm:w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Expense Summary */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <h3 className="font-medium text-gray-900 dark:text-white mb-2">{expense.description}</h3>
            <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">LKR {expense.amount.toFixed(2)}</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">Paid by {expense.paidBy}</p>
            {expense.isSplit && (
              <div className="mt-2">
                <span className="text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900 px-2 py-1 rounded-full">
                  Currently split with {expense.participants?.length || 0} people
                </span>
              </div>
            )}
          </div>

          {/* Split Type Selection */}
          <div className="mb-4 sm:mb-6">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Split Type</label>
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  value="equal"
                  checked={splitType === 'equal'}
                  onChange={(e) => setSplitType(e.target.value)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Split Equally</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  value="custom"
                  checked={splitType === 'custom'}
                  onChange={(e) => setSplitType(e.target.value)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700 dark:text-gray-300">Custom Amounts</span>
              </label>
            </div>
          </div>

          {/* Add Participant */}
          <div className="mb-4 sm:mb-6">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
              <input
                type="text"
                value={newParticipant}
                onChange={(e) => setNewParticipant(e.target.value)}
                placeholder="Add participant name"
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                onKeyPress={(e) => e.key === 'Enter' && addParticipant()}
              />
              <button
                onClick={addParticipant}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Add
              </button>
            </div>
          </div>

          {/* Participants List */}
          <div className="mb-4 sm:mb-6">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
              Participants ({participants.length})
            </h3>
            <div className="space-y-3">
              {participants.map((participant) => (
                <div key={participant.id} className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{participant.name}</p>
                    {participant.isPayer && (
                      <span className="text-xs text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900 px-2 py-1 rounded-full">
                        Payer
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between sm:justify-end space-x-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">LKR</span>
                      <input
                        type="number"
                        step="0.01"
                        value={participant.amount.toFixed(2)}
                        onChange={(e) => updateParticipantAmount(participant.id, e.target.value)}
                        disabled={splitType === 'equal'}
                        className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 dark:disabled:bg-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      />
                    </div>
                    {!participant.isPayer && participants.length > 1 && (
                      <button
                        onClick={() => removeParticipant(participant.id)}
                        className="text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 p-1"
                      >
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Split Equally Button */}
          {splitType === 'equal' && (
            <div className="mb-4 sm:mb-6">
              <button
                onClick={splitEqually}
                className="w-full px-4 py-3 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 text-sm sm:text-base"
              >
                Split LKR {expense.amount.toFixed(2)} Equally (LKR {(expense.amount / participants.length).toFixed(2)} each)
              </button>
            </div>
          )}

          {/* Total Summary */}
          <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Total Split:</span>
              <span className={`text-base sm:text-lg font-semibold ${Math.abs(difference) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                LKR {totalSplit.toFixed(2)}
              </span>
            </div>
            {Math.abs(difference) >= 0.01 && (
              <div className="flex justify-between items-center mt-1">
                <span className="text-sm text-gray-600 dark:text-gray-400">Difference:</span>
                <span className={`text-sm font-medium ${difference > 0 ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'}`}>
                  {difference > 0 ? '+' : ''}LKR {difference.toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-3">
            <button
              onClick={handleSave}
              disabled={Math.abs(difference) >= 0.01}
              className="flex-1 px-4 py-3 sm:py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
            >
              {expense.isSplit ? 'Update Split' : 'Save Split'}
            </button>
            <button
              onClick={onCancel}
              className="flex-1 px-4 py-3 sm:py-2 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md hover:bg-gray-400 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-500 text-sm sm:text-base"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExpenseSplit;
