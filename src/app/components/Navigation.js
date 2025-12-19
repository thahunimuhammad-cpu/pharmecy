import Link from 'next/link';

export default function Navigation() {
  return (
    <nav className="bg-blue-600 text-white p-4">
      <div className="container mx-auto flex justify-between items-center">
        <h1 className="text-xl font-bold">Medical Store Management</h1>
        <ul className="flex space-x-4">
          <li><Link href="/dashboard" className="hover:underline">Dashboard</Link></li>
          <li><Link href="/billing" className="hover:underline">Billing</Link></li>
          <li><Link href="/inventory" className="hover:underline">Inventory</Link></li>
          <li><Link href="/customers" className="hover:underline">Customers</Link></li>
        </ul>
      </div>
    </nav>
  );
}