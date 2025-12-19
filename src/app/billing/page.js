'use client';

import { useState, useMemo, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { Printer } from 'lucide-react';

export default function Billing() {
  const { state, addSale } = useData();
  const [medicines, setMedicines] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    setMedicines(state.medicines);
    setCustomers(state.customers);
  }, [state.medicines, state.customers]);

  const filteredMedicines = useMemo(() => {
    return medicines.filter(m => m.name.toLowerCase().includes(search.toLowerCase()));
  }, [medicines, search]);

  const addToCart = (medicine) => {
    const existing = cart.find(item => item.id === medicine.id);
    if (existing) {
      setCart(cart.map(item => item.id === medicine.id ? { ...item, qty: item.qty + 1 } : item));
    } else {
      setCart([...cart, { ...medicine, qty: 1 }]);
    }
  };

  const updateQty = (id, qty) => {
    if (qty <= 0) {
      setCart(cart.filter(item => item.id !== id));
    } else {
      setCart(cart.map(item => item.id === id ? { ...item, qty } : item));
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const profit = cart.reduce((sum, item) => sum + (item.price - item.cost) * item.qty, 0);

  const completeSale = async () => {
    if (!selectedCustomer) {
      alert('Please select a customer');
      return;
    }
    if (cart.length === 0) {
      alert('Cart is empty');
      return;
    }
    // Check stock
    for (const item of cart) {
      const med = medicines.find(m => m.id === item.id);
      if (med.stock < item.qty) {
        alert(`Insufficient stock for ${med.name}`);
        return;
      }
    }
    
    try {
      await addSale({
        customer_id: selectedCustomer.id,
        total,
        profit,
        items: cart
      });
      setCart([]);
      setSelectedCustomer(null);
      alert('Sale completed successfully! 🎉');
    } catch (error) {
      alert('Error completing sale: ' + error.message);
    }
  };

  const handlePrint = () => {
    const now = new Date();
    const billNumber = `BILL-${now.getTime()}`;
    const dateStr = now.toLocaleDateString();
    const timeStr = now.toLocaleTimeString();
    
    const printContent = `
      <div style="max-width: 400px; margin: 0 auto; padding: 20px; font-family: monospace; font-size: 12px; color: black;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="font-size: 18px; font-weight: bold;">Medical Store & Pharmacy</h1>
          <p style="font-size: 10px;">streat 233,bhakkar,pakistan</p>
          <p style="font-size: 10px;">Phone: +92-3126548510</p>
          <p style="font-size: 10px;">Email: thahunimuhammad@gmail.com</p>
        </div>
        
        <div style="border-top: 1px solid black; border-bottom: 1px solid black; padding: 8px 0; margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between;">
            <span>Bill No:</span>
            <span>${billNumber}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>Date:</span>
            <span>${dateStr}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>Time:</span>
            <span>${timeStr}</span>
          </div>
          ${selectedCustomer ? `<div style="display: flex; justify-content: space-between;">
            <span>Customer:</span>
            <span>${selectedCustomer.name}</span>
          </div>` : ''}
        </div>
        
        <div style="margin-bottom: 16px;">
          <div style="display: grid; grid-template-columns: 6fr 2fr 2fr 2fr; gap: 8px; font-weight: bold; border-bottom: 1px solid black; padding-bottom: 4px; margin-bottom: 8px;">
            <div>Item</div>
            <div style="text-align: center;">Qty</div>
            <div style="text-align: right;">Price</div>
            <div style="text-align: right;">Total</div>
          </div>
          ${cart.map(item => `
            <div style="display: grid; grid-template-columns: 6fr 2fr 2fr 2fr; gap: 8px; padding: 4px 0;">
              <div>${item.name}</div>
              <div style="text-align: center;">${item.qty}</div>
              <div style="text-align: right;">Rs${item.price.toFixed(2)}</div>
              <div style="text-align: right;">Rs${(item.price * item.qty).toFixed(2)}</div>
            </div>
          `).join('')}
        </div>
        
        <div style="border-top: 1px solid black; padding-top: 8px;">
          <div style="display: flex; justify-content: space-between; font-weight: bold;">
            <span>Subtotal:</span>
            <span>Rs${total.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>Expected Profit:</span>
            <span>Rs${profit.toFixed(2)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 14px; border-top: 1px solid black; padding-top: 4px; margin-top: 4px;">
            <span>Total Amount:</span>
            <span>Rs${total.toFixed(2)}</span>
          </div>
        </div>
        
        <div style="text-align: center; margin-top: 24px; font-size: 10px;">
          <p>Thank you for your business!</p>
          <p>Please visit again.</p>
        </div>
      </div>
    `;
    
    const originalContent = document.body.innerHTML;
    document.body.innerHTML = printContent;
    window.print();
    document.body.innerHTML = originalContent;
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl md:text-4xl font-bold text-gray-800">Billing System</h1>
            <p className="text-gray-600 mt-1 text-sm md:text-base">Process sales and manage transactions</p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-sm text-gray-600">Cart Items</p>
            <p className="text-2xl md:text-3xl font-bold text-blue-600">{cart.length}</p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 md:gap-6">
          {/* Left: Medicine Search */}
          <div className="bg-white rounded-xl shadow-md p-4 md:p-6 print:hidden">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl md:text-2xl">🔍</span>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">Search Medicines</h2>
            </div>
            
            <div className="relative mb-4">
              <input
                type="text"
                placeholder="Type medicine name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full p-3 pl-10 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition text-sm md:text-base"
              />
              <span className="absolute left-3 top-3.5 text-gray-400">🔎</span>
            </div>
            
            <div className="space-y-2 max-h-64 md:max-h-96 overflow-y-auto">
              {filteredMedicines.length === 0 ? (
                <p className="text-center text-gray-500 py-8 italic">No medicines found</p>
              ) : (
                filteredMedicines.map(m => (
                  <div 
                    key={m.id} 
                    className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-gradient-to-r from-gray-50 to-white p-3 md:p-4 rounded-lg border border-gray-200 hover:border-blue-300 hover:shadow-md transition gap-3"
                  >
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm md:text-base">
                        {m.name.substring(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 text-sm md:text-base truncate">{m.name}</p>
                        <div className="flex flex-col sm:flex-row gap-1 sm:gap-3 text-xs md:text-sm">
                          <span className="text-gray-600">Stock: <span className="font-semibold text-green-600">{m.stock}</span></span>
                          <span className="text-gray-600">Price: <span className="font-semibold text-blue-600">Rs{m.price}</span></span>
                        </div>
                      </div>
                    </div>
                    <button 
                      onClick={() => addToCart(m)} 
                      className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-green-600 text-white px-3 md:px-4 py-2 rounded-lg hover:shadow-lg transform hover:scale-105 transition font-semibold text-sm md:text-base"
                    >
                      + Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Cart */}
          <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xl md:text-2xl">🛒</span>
              <h2 className="text-xl md:text-2xl font-bold text-gray-800">Shopping Cart</h2>
            </div>
            
            {cart.length === 0 ? (
              <div className="text-center py-8 md:py-12">
                <div className="text-4xl md:text-6xl mb-4">🛒</div>
                <p className="text-gray-500 text-base md:text-lg">Your cart is empty</p>
                <p className="text-gray-400 text-xs md:text-sm mt-2">Add medicines from the left panel</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-64 md:max-h-80 overflow-y-auto mb-4">
                {cart.map(item => (
                  <div 
                    key={item.id} 
                    className="bg-gradient-to-r from-blue-50 to-white p-3 md:p-4 rounded-lg border-l-4 border-blue-500"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-800 text-sm md:text-base truncate">{item.name}</p>
                        <p className="text-xs md:text-sm text-gray-600">Price: Rs{item.price.toFixed(2)}</p>
                      </div>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="text-red-500 hover:text-red-700 font-bold text-lg md:text-xl ml-2"
                      >
                        ×
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs md:text-sm text-gray-600">Qty:</span>
                        <input
                          type="number"
                          value={item.qty}
                          onChange={(e) => updateQty(item.id, parseInt(e.target.value) || 1)}
                          className="w-16 md:w-20 p-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition text-center font-semibold text-sm"
                          min="1"
                        />
                      </div>
                      <div className="text-left sm:text-right">
                        <p className="text-base md:text-lg font-bold text-blue-600">Rs{(item.price * item.qty).toFixed(2)}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Cart Summary */}
            <div className="border-t-2 border-gray-200 pt-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium text-sm md:text-base">Subtotal:</span>
                <span className="text-lg md:text-xl font-bold text-gray-800">Rs{total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium text-sm md:text-base">Expected Profit:</span>
                <span className="text-lg md:text-xl font-bold text-green-600">Rs{profit.toFixed(2)}</span>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 md:p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-base md:text-lg font-bold text-gray-800">Total Amount:</span>
                  <span className="text-2xl md:text-3xl font-bold text-blue-600">Rs{total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Customer Selection */}
        <div className="bg-white rounded-xl shadow-md p-4 md:p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl md:text-2xl">👤</span>
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">Select Customer</h2>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <select
              value={selectedCustomer?.id || ''}
              onChange={(e) => setSelectedCustomer(customers.find(c => c.id == e.target.value) || null)}
              className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition text-base md:text-lg"
            >
              <option value="">-- Select a Customer --</option>
              {customers.map(c => (
                <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
              ))}
            </select>
            
            {selectedCustomer && (
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-3 md:p-4 rounded-lg border-l-4 border-green-500">
                <p className="text-xs md:text-sm text-gray-600">Selected Customer:</p>
                <p className="text-base md:text-lg font-bold text-gray-800">{selectedCustomer.name}</p>
                <p className="text-xs md:text-sm text-gray-600">{selectedCustomer.phone}</p>
              </div>
            )}
          </div>
        </div>

        {/* Complete Sale Button */}
        <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4">
          <button 
            onClick={handlePrint} 
            disabled={cart.length === 0}
            className={`px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-xl font-bold shadow-lg transform transition flex items-center justify-center gap-2 ${
              cart.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-green-500 text-white hover:shadow-2xl hover:scale-105'
            }`}
          >
            <Printer size={20} />
            Print Bill
          </button>
          <button 
            onClick={completeSale} 
            disabled={cart.length === 0 || !selectedCustomer}
            className={`px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-xl font-bold shadow-lg transform transition ${
              cart.length === 0 || !selectedCustomer
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:shadow-2xl hover:scale-105'
            }`}
          >
            {cart.length === 0 || !selectedCustomer 
              ? '⚠️ Complete Requirements' 
              : '✅ Complete Sale'}
          </button>
        </div>
      </div>
    </div>
  );
}