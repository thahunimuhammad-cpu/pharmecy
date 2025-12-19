'use client';

import { useData } from '../context/DataContext';

export default function Dashboard() {
  const { state } = useData();
  const { medicines, sales } = state;

  const totalMedicines = medicines.length;
  const totalStock = medicines.reduce((sum, m) => sum + m.stock, 0);
  const totalSales = sales.length;
  const totalProfit = sales.reduce((sum, s) => sum + s.profit, 0);

  const lowStock = medicines.filter(m => m.stock < 100);

  const now = new Date();
  const threeMonthsLater = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());
  const expiringSoon = medicines.filter(m => new Date(m.expiry) <= threeMonthsLater);

  const recentSales = sales.slice(-5).reverse();

  return (
    <div className="space-y-6 p-6 bg-gray-50 min-h-screen">
      <h1 className="text-4xl font-bold text-gray-800 mb-8">Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg transform transition hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90 mb-1">Total Medicines</p>
              <p className="text-4xl font-bold">{totalMedicines}</p>
            </div>
            <div className="text-5xl opacity-20">💊</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg transform transition hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90 mb-1">Total Stock</p>
              <p className="text-4xl font-bold">{totalStock}</p>
            </div>
            <div className="text-5xl opacity-20">📦</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg transform transition hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90 mb-1">Total Sales</p>
              <p className="text-4xl font-bold">{totalSales}</p>
            </div>
            <div className="text-5xl opacity-20">🛒</div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg transform transition hover:scale-105">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium opacity-90 mb-1">Total Profit</p>
              <p className="text-4xl font-bold">Rs{totalProfit.toFixed(2)}</p>
            </div>
            <div className="text-5xl opacity-20">💰</div>
          </div>
        </div>
      </div>

      {/* Alerts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-2">⚠️</span>
            <h2 className="text-xl font-bold text-gray-800">Low Stock Alerts</h2>
          </div>
          {lowStock.length === 0 ? (
            <p className="text-gray-500 italic">No low stock items.</p>
          ) : (
            <div className="space-y-2">
              {lowStock.map(m => (
                <div key={m.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border-l-4 border-red-500">
                  <span className="font-medium text-gray-700">{m.name}</span>
                  <span className="text-red-600 font-bold">{m.stock} units</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
          <div className="flex items-center mb-4">
            <span className="text-2xl mr-2">⏰</span>
            <h2 className="text-xl font-bold text-gray-800">Expiring Soon</h2>
          </div>
          {expiringSoon.length === 0 ? (
            <p className="text-gray-500 italic">No medicines expiring soon.</p>
          ) : (
            <div className="space-y-2">
              {expiringSoon.map(m => (
                <div key={m.id} className="flex justify-between items-center p-3 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
                  <span className="font-medium text-gray-700">{m.name}</span>
                  <span className="text-yellow-700 font-semibold">{new Date(m.expiry).toLocaleDateString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Sales */}
      <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <div className="flex items-center mb-4">
          <span className="text-2xl mr-2">📊</span>
          <h2 className="text-xl font-bold text-gray-800">Recent Sales</h2>
        </div>
        {recentSales.length === 0 ? (
          <p className="text-gray-500 italic">No recent sales.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Total</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Profit</th>
                </tr>
              </thead>
              <tbody>
                {recentSales.map((s, idx) => (
                  <tr key={s.id} className={`border-b border-gray-100 hover:bg-gray-50 transition ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                    <td className="py-3 px-4 text-gray-700">{new Date(s.date).toLocaleDateString()}</td>
                    <td className="py-3 px-4 text-gray-700 font-medium">Rs{s.total.toFixed(2)}</td>
                    <td className="py-3 px-4 text-green-600 font-semibold">Rs{s.profit.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}