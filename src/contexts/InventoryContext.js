import React, { createContext, useContext, useState, useEffect } from 'react';
import { firebaseData } from '../services/firebaseData.js';

const InventoryContext = createContext();

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};

export const InventoryProvider = ({ children }) => {
  // State for all inventory data
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  // CRUD Operations for Products
  const addProduct = async (product) => {
    try {
      const newProduct = await firebaseData.products.add(product);
      setProducts(prev => [...prev, newProduct]);
      return newProduct;
    } catch (error) {
      console.error('Error adding product:', error);
      throw error;
    }
  };

  const updateProduct = async (id, updates) => {
    try {
      await firebaseData.products.update(id, updates);
      setProducts(prev => prev.map(product => 
        product.id === id ? { ...product, ...updates } : product
      ));
    } catch (error) {
      console.error('Error updating product:', error);
      throw error;
    }
  };

  const deleteProduct = async (id) => {
    try {
      await firebaseData.products.delete(id);
      setProducts(prev => prev.filter(product => product.id !== id));
    } catch (error) {
      console.error('Error deleting product:', error);
      throw error;
    }
  };

  // CRUD Operations for Categories
  const addCategory = async (category) => {
    try {
      const newCategory = await firebaseData.categories.add(category);
      setCategories(prev => [...prev, newCategory]);
      return newCategory;
    } catch (error) {
      console.error('Error adding category:', error);
      throw error;
    }
  };

  const updateCategory = async (id, updates) => {
    try {
      await firebaseData.categories.update(id, updates);
      setCategories(prev => prev.map(category => 
        category.id === id ? { ...category, ...updates } : category
      ));
    } catch (error) {
      console.error('Error updating category:', error);
      throw error;
    }
  };

  const deleteCategory = async (id) => {
    try {
      await firebaseData.categories.delete(id);
      setCategories(prev => prev.filter(category => category.id !== id));
    } catch (error) {
      console.error('Error deleting category:', error);
      throw error;
    }
  };





  // Sales Management
  const addSale = async (saleData) => {
    try {
      // First, add the sale to Firebase
      const newSale = await firebaseData.sales.add(saleData);
      
      // Update local state
      setSales(prev => [...prev, newSale]);
      
      // Update product stock levels
      for (const item of saleData.items) {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          const newStock = product.currentStock - item.quantity;
          // Update in Firebase
          await firebaseData.products.update(item.productId, { currentStock: Math.max(0, newStock) });
          // Update local state
          setProducts(prev => prev.map(p => 
            p.id === item.productId 
              ? { ...p, currentStock: Math.max(0, newStock) }
              : p
          ));
        }
      }
      
      return newSale;
    } catch (error) {
      console.error('Error adding sale:', error);
      throw error;
    }
  };

  const getSales = async () => {
    try {
      const salesData = await firebaseData.sales.getAll();
      setSales(salesData);
      return salesData;
    } catch (error) {
      console.error('Error getting sales:', error);
      throw error;
    }
  };

  const updateSale = async (id, updates) => {
    try {
      await firebaseData.sales.update(id, updates);
      setSales(prev => prev.map(sale => 
        sale.id === id ? { ...sale, ...updates } : sale
      ));
      return { success: true };
    } catch (error) {
      console.error('Error updating sale:', error);
      throw error;
    }
  };

  const getSaleById = (id) => {
    return sales.find(sale => sale.id === id);
  };

  const getSalesByDateRange = (startDate, endDate) => {
    return sales.filter(sale => {
      const saleDate = new Date(sale.date);
      return saleDate >= startDate && saleDate <= endDate;
    });
  };

  const getSalesByCustomer = (customerId) => {
    return sales.filter(sale => sale.customerId === customerId);
  };

  // Inventory Management
  const updateStock = (productId, quantity, type = 'add') => {
    setProducts(prev => prev.map(product => {
      if (product.id === productId) {
        const newStock = type === 'add' ? product.currentStock + quantity : product.currentStock - quantity;
        return { ...product, currentStock: Math.max(0, newStock) };
      }
      return product;
    }));
  };

  const getLowStockProducts = () => {
    return products.filter(product => product.currentStock <= product.reorderPoint);
  };

  const getProductById = (id) => {
    return products.find(product => product.id === id);
  };

  const searchProducts = (query) => {
    const lowercaseQuery = query.toLowerCase();
    return products.filter(product => 
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.sku.toLowerCase().includes(lowercaseQuery) ||
      product.category.toLowerCase().includes(lowercaseQuery)
    );
  };

  // Load data from Firebase on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Load all data in parallel
        const [productsData, categoriesData, salesData] = await Promise.all([
          firebaseData.products.getAll(),
          firebaseData.categories.getAll(),
          firebaseData.sales.getAll()
        ]);
        
        setProducts(productsData);
        setCategories(categoriesData);
        setSales(salesData);
      } catch (error) {
        console.error('Error loading data:', error);
        // Set empty arrays if Firebase is not available
        setProducts([]);
        setCategories([]);
        setSales([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const value = {
    // Data
    products,
    categories,
    sales,
    loading,
    
    // Product operations
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    searchProducts,
    
    // Category operations
    addCategory,
    updateCategory,
    deleteCategory,
    

    
    // Sales operations
    addSale,
    getSales,
    updateSale,
    getSaleById,
    getSalesByDateRange,
    getSalesByCustomer,
    
    // Inventory operations
    updateStock,
    getLowStockProducts
  };

  return (
    <InventoryContext.Provider value={value}>
      {children}
    </InventoryContext.Provider>
  );
};
