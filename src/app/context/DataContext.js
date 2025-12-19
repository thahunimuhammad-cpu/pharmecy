'use client';

import { createContext, useContext, useReducer, useEffect } from 'react';
import { supabase } from '../../lib/supabase';

const DataContext = createContext();

const initialState = {
  medicines: [],
  customers: [],
  sales: [],
  loading: true,
};

function dataReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'LOAD_DATA':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_MEDICINE':
      return { ...state, medicines: [...state.medicines, action.payload] };
    case 'UPDATE_MEDICINE':
      return {
        ...state,
        medicines: state.medicines.map(m => m.id === action.payload.id ? action.payload : m),
      };
    case 'DELETE_MEDICINE':
      return {
        ...state,
        medicines: state.medicines.filter(m => m.id !== action.payload),
      };
    case 'ADD_CUSTOMER':
      return { ...state, customers: [...state.customers, action.payload] };
    case 'UPDATE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.map(c => c.id === action.payload.id ? action.payload : c),
      };
    case 'DELETE_CUSTOMER':
      return {
        ...state,
        customers: state.customers.filter(c => c.id !== action.payload),
      };
    case 'ADD_SALE':
      return { ...state, sales: [...state.sales, action.payload] };
    default:
      return state;
  }
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [medicinesRes, customersRes, salesRes] = await Promise.all([
        supabase.from('medicines').select('*').order('created_at', { ascending: false }),
        supabase.from('customers').select('*').order('created_at', { ascending: false }),
        supabase.from('sales').select('*, sale_items(*)').order('date', { ascending: false }),
      ]);

      dispatch({
        type: 'LOAD_DATA',
        payload: {
          medicines: medicinesRes.data || [],
          customers: customersRes.data || [],
          sales: salesRes.data || [],
        },
      });
    } catch (error) {
      console.error('Error loading data:', error);
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const addMedicine = async (medicine) => {
    try {
      const { data, error } = await supabase.from('medicines').insert([medicine]).select();
      if (error) throw error;
      dispatch({ type: 'ADD_MEDICINE', payload: data[0] });
      return data[0];
    } catch (error) {
      console.error('Error adding medicine:', error);
      throw error;
    }
  };

  const updateMedicine = async (id, updates) => {
    try {
      const { data, error } = await supabase.from('medicines').update(updates).eq('id', id).select();
      if (error) throw error;
      dispatch({ type: 'UPDATE_MEDICINE', payload: data[0] });
      return data[0];
    } catch (error) {
      console.error('Error updating medicine:', error);
      throw error;
    }
  };

  const deleteMedicine = async (id) => {
    try {
      const { error } = await supabase.from('medicines').delete().eq('id', id);
      if (error) throw error;
      dispatch({ type: 'DELETE_MEDICINE', payload: id });
    } catch (error) {
      console.error('Error deleting medicine:', error);
      throw error;
    }
  };

  const addCustomer = async (customer) => {
    try {
      const { data, error } = await supabase.from('customers').insert([customer]).select();
      if (error) throw error;
      dispatch({ type: 'ADD_CUSTOMER', payload: data[0] });
      return data[0];
    } catch (error) {
      console.error('Error adding customer:', error);
      throw error;
    }
  };

  const updateCustomer = async (id, updates) => {
    try {
      const { data, error } = await supabase.from('customers').update(updates).eq('id', id).select();
      if (error) throw error;
      dispatch({ type: 'UPDATE_CUSTOMER', payload: data[0] });
      return data[0];
    } catch (error) {
      console.error('Error updating customer:', error);
      throw error;
    }
  };

  const deleteCustomer = async (id) => {
    try {
      const { error } = await supabase.from('customers').delete().eq('id', id);
      if (error) throw error;
      dispatch({ type: 'DELETE_CUSTOMER', payload: id });
    } catch (error) {
      console.error('Error deleting customer:', error);
      throw error;
    }
  };

  const addSale = async (saleData) => {
    try {
      const { data, error } = await supabase.from('sales').insert([{
        customer_id: saleData.customer_id,
        total: saleData.total,
        profit: saleData.profit,
      }]).select();
      if (error) throw error;
      const sale = data[0];

      // Add sale items
      const saleItems = saleData.items.map(item => ({
        sale_id: sale.id,
        medicine_id: item.id,
        quantity: item.qty,
        price: item.price,
        cost: item.cost,
      }));
      const { error: itemsError } = await supabase.from('sale_items').insert(saleItems);
      if (itemsError) throw itemsError;

      // Update medicine stock
      for (const item of saleData.items) {
        await supabase.from('medicines').update({
          stock: item.stock - item.qty
        }).eq('id', item.id);
      }

      dispatch({ type: 'ADD_SALE', payload: { ...sale, sale_items: saleItems } });
      return sale;
    } catch (error) {
      console.error('Error adding sale:', error);
      throw error;
    }
  };

  return (
    <DataContext.Provider value={{ 
      state, 
      dispatch, 
      loadData, 
      addMedicine, 
      updateMedicine, 
      deleteMedicine,
      addCustomer,
      updateCustomer,
      deleteCustomer,
      addSale
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  return useContext(DataContext);
}