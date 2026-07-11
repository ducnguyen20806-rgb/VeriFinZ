import { useState } from 'react';

export default function TransactionForm({ onAdd }) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = async (e) => { 
    e.preventDefault();
    if (!amount || !note) return;
    
    await onAdd({ amount, note }); 
    
    setAmount('');
    setNote('');
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border mt-6">
      <h2 className="text-xl font-bold mb-4">Thêm giao dịch mới</h2>
      <input 
        type="number" value={amount} onChange={(e) => setAmount(e.target.value)}
        placeholder="Số tiền (VNĐ)" className="w-full p-2 border rounded mb-4" 
      />
      <input 
        type="text" value={note} onChange={(e) => setNote(e.target.value)}
        placeholder="Ghi chú" className="w-full p-2 border rounded mb-4" 
      />
      <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">
        Lưu giao dịch
      </button>
    </form>
  );
}