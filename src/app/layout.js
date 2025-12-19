import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navigation from "./components/Navigation";
import { DataProvider } from "./context/DataContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Medical Store & Pharmacy Management",
  description: "Manage inventory, billing, and customers for a medical store",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gradient-to-br from-blue-50 via-white to-green-50`}
        style={{ '--topbar-gradient': 'linear-gradient(to right, #2563eb, #16a34a)' }}
      >
        <DataProvider>
          <div className="min-h-screen flex flex-col">
            {/* Navigation */}
            <Navigation />
            
            {/* Main Content */}
            <main className="flex-1">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl">
                {children}
              </div>
            </main>
            
            {/* Footer */}
            <footer className="bg-gradient-to-r from-blue-600 to-green-600 text-white mt-auto shadow-lg">
              <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Brand Section */}
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                      <div className="bg-white rounded-full p-2 shadow-md">
                        <span className="text-3xl">⚕️</span>
                      </div>
                      <div>
                        <p className="font-bold text-lg text-white">Pharmacy & Store Management</p>
                        <p className="text-sm text-blue-100">Professional Healthcare Solutions</p>
                      </div>
                    </div>
                    <p className="text-sm text-blue-100 leading-relaxed">
                      Streamline your pharmacy operations with our comprehensive management system.
                    </p>
                  </div>
                  
                  
                  
                  {/* Contact Info */}
                  <div className="flex flex-col gap-3">
                    <h3 className="font-semibold text-lg text-white border-b border-blue-400 pb-2">Support</h3>
                    <div className="space-y-2 text-sm text-blue-100">
                      <p className="flex items-center gap-2">
                        <span>📧</span>
                        <span>support@pharmacy.com</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span>📞</span>
                        <span>+1 (555) 123-4567</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <span>🕒</span>
                        <span>24/7 Support Available</span>
                      </p>
                    </div>
                  </div>
                </div>
                
                
              </div>
            </footer>
          </div>
        </DataProvider>
      </body>
    </html>
  );
}