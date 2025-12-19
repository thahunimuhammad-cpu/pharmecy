-- Create tables for Medical Store Management System

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Medicines table
CREATE TABLE medicines (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  batch TEXT,
  expiry DATE,
  price NUMERIC(10,2) NOT NULL,
  cost NUMERIC(10,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Customers table
CREATE TABLE customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sales table
CREATE TABLE sales (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES customers(id),
  date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  total NUMERIC(10,2) NOT NULL,
  profit NUMERIC(10,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sale items table (for items in each sale)
CREATE TABLE sale_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sale_id UUID REFERENCES sales(id) ON DELETE CASCADE,
  medicine_id UUID REFERENCES medicines(id),
  quantity INTEGER NOT NULL,
  price NUMERIC(10,2) NOT NULL,  -- Price at time of sale
  cost NUMERIC(10,2) NOT NULL,   -- Cost at time of sale
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_medicines_name ON medicines(name);
CREATE INDEX idx_medicines_expiry ON medicines(expiry);
CREATE INDEX idx_customers_name ON customers(name);
CREATE INDEX idx_sales_customer_id ON sales(customer_id);
CREATE INDEX idx_sales_date ON sales(date);
CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_sale_items_medicine_id ON sale_items(medicine_id);

-- Enable Row Level Security (RLS) if needed for security
-- ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE sale_items ENABLE ROW LEVEL SECURITY;

-- Create policies if RLS is enabled (adjust based on your auth setup)
-- For now, allow all operations (you can restrict later)
-- CREATE POLICY "Allow all operations on medicines" ON medicines FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on customers" ON customers FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on sales" ON sales FOR ALL USING (true);
-- CREATE POLICY "Allow all operations on sale_items" ON sale_items FOR ALL USING (true);