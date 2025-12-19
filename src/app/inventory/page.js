'use client';

import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Download, Upload } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function Inventory() {
  const { state, addMedicine, updateMedicine, deleteMedicine } = useData();
  const [medicines, setMedicines] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState(null);
  const [form, setForm] = useState({ name: '', batch: '', expiry: '', price: 0, cost: 0, stock: 0 });

  useEffect(() => {
    setMedicines(state.medicines);
  }, [state.medicines]);

  const openModal = (medicine = null) => {
    if (medicine) {
      setEditingMedicine(medicine);
      setForm(medicine);
    } else {
      setEditingMedicine(null);
      setForm({ name: '', batch: '', expiry: '', price: 0, cost: 0, stock: 0 });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingMedicine(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingMedicine) {
        await updateMedicine(editingMedicine.id, form);
      } else {
        await addMedicine(form);
      }
      closeModal();
    } catch (error) {
      alert('Error saving medicine: ' + error.message);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Are you sure you want to delete this medicine?')) {
      try {
        await deleteMedicine(id);
      } catch (error) {
        alert('Error deleting medicine: ' + error.message);
      }
    }
  };

  const exportToExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(medicines);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventory');
    XLSX.writeFile(workbook, 'inventory.xlsx');
  };

  const importFromExcel = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        // Assuming the Excel has columns: name, batch, expiry, price, cost, stock
        for (const row of jsonData) {
          if (row.name && row.batch && row.expiry && row.price && row.cost && row.stock) {
            try {
              await addMedicine({
                name: row.name,
                batch: row.batch,
                expiry: row.expiry,
                price: parseFloat(row.price),
                cost: parseFloat(row.cost),
                stock: parseInt(row.stock)
              });
            } catch (error) {
              console.error('Error importing medicine:', error);
            }
          }
        }
        alert('Import completed!');
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const totalStock = medicines.reduce((sum, m) => sum + m.stock, 0);
  const totalValue = medicines.reduce((sum, m) => sum + (m.price * m.stock), 0);
  const lowStockCount = medicines.filter(m => m.stock < 200).length;

  // Check for expiring soon (within 3 months)
  const now = new Date();
  const threeMonthsLater = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
  const expiringSoonCount = medicines.filter(m => new Date(m.expiry) <= threeMonthsLater).length;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Inventory Management</h1>
            <p className="text-gray-600 mt-1">Manage your medicine stock</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={exportToExcel} 
              className="bg-green-500 text-white px-4 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition flex items-center gap-2 font-semibold"
            >
              <Download size={20} />
              Export Excel
            </button>
            <label className="bg-purple-500 text-white px-4 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition flex items-center gap-2 font-semibold cursor-pointer">
              <Upload size={20} />
              Import Excel
              <input type="file" accept=".xlsx,.xls" onChange={importFromExcel} className="hidden" />
            </label>
            <button 
              onClick={() => openModal()} 
              className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition flex items-center gap-2 font-semibold"
            >
              <span className="text-xl">+</span>
              Add Medicine
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Items</p>
                <p className="text-3xl font-bold text-gray-800">{medicines.length}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-green-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Stock</p>
                <p className="text-3xl font-bold text-gray-800">{totalStock}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Inventory Value</p>
                <p className="text-3xl font-bold text-gray-800">Rs{totalValue.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-md border-l-4 border-red-500">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Low Stock</p>
                <p className="text-3xl font-bold text-gray-800">{lowStockCount}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {(lowStockCount > 0 || expiringSoonCount > 0) && (
          <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
            <div className="flex items-center gap-2">
              <span className="text-2xl">⚡</span>
              <div>
                <p className="font-semibold text-yellow-800">Attention Required</p>
                <p className="text-sm text-yellow-700">
                  {lowStockCount > 0 && `${lowStockCount} item(s) low on stock. `}
                  {expiringSoonCount > 0 && `${expiringSoonCount} item(s) expiring soon.`}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Inventory Table */}
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-gray-200">
                  <th className="p-4 text-left font-semibold text-gray-700">Name</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Batch</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Expiry</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Price</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Cost</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Stock</th>
                  <th className="p-4 text-left font-semibold text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {medicines.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-500 italic">
                      No medicines in inventory. Add your first medicine!
                    </td>
                  </tr>
                ) : (
                  medicines.map((m, idx) => {
                    const isLowStock = m.stock < 200;
                    const isExpiringSoon = new Date(m.expiry) <= threeMonthsLater;
                    
                    return (
                      <tr 
                        key={m.id} 
                        className={`border-b border-gray-100 hover:bg-green-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-green-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                              {m.name.substring(0, 2).toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-800">{m.name}</span>
                          </div>
                        </td>
                        <td className="p-4 text-gray-700">{m.batch}</td>
                        <td className="p-4">
                          <span className={`${isExpiringSoon ? 'text-red-600 font-semibold' : 'text-gray-700'}`}>
                            {new Date(m.expiry).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="p-4 text-gray-700 font-medium">Rs{m.price.toFixed(2)}</td>
                        <td className="p-4 text-gray-700">Rs{m.cost.toFixed(2)}</td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            isLowStock 
                              ? 'bg-red-100 text-red-700' 
                              : 'bg-green-100 text-green-700'
                          }`}>
                            {m.stock}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button 
                              onClick={() => openModal(m)} 
                              className="bg-blue-100 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-200 transition font-medium"
                            >
                              Edit
                            </button>
                            <button 
                              onClick={() => handleDelete(m.id)} 
                              className="bg-red-100 text-red-600 px-4 py-2 rounded-lg hover:bg-red-200 transition font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full transform transition-all">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingMedicine ? '✏️ Edit Medicine' : '➕ Add Medicine'}
              </h2>
              <button 
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Medicine Name</label>
                <input
                  type="text"
                  placeholder="Enter medicine name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Batch Number</label>
                <input
                  type="text"
                  placeholder="Enter batch number"
                  value={form.batch}
                  onChange={(e) => setForm({ ...form, batch: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Expiry Date</label>
                <input
                  type="date"
                  value={form.expiry}
                  onChange={(e) => setForm({ ...form, expiry: e.target.value })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                  required
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Price (Rs)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                    step="0.01"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Cost (Rs)</label>
                  <input
                    type="number"
                    placeholder="0.00"
                    value={form.cost}
                    onChange={(e) => setForm({ ...form, cost: parseFloat(e.target.value) || 0 })}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                    step="0.01"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Stock Quantity</label>
                <input
                  type="number"
                  placeholder="0"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
                  className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-green-500 focus:outline-none transition"
                  required
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" 
                  onClick={closeModal} 
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition font-medium"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={handleSubmit} 
                  className="px-6 py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:shadow-lg transform hover:scale-105 transition font-medium"
                >
                  {editingMedicine ? 'Update' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}