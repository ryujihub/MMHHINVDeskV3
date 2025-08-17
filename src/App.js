import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Box, CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider/index.js';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns/index.js';

// Layout Components
import Layout from './components/Layout/Layout.js';
import Sidebar from './components/Layout/Sidebar.js';
import Header from './components/Layout/Header.js';

// Page Components
import Dashboard from './pages/Dashboard.js';
import Products from './pages/Products.js';
import Categories from './pages/Categories.js';
import SalesOrders from './pages/SalesOrders.js';
import Reports from './pages/Reports.js';
import Settings from './pages/Settings.js';
import Login from './pages/Login.js';

// Context
import { AuthProvider, useAuth } from './contexts/AuthContext.js';
import { InventoryProvider } from './contexts/InventoryContext.js';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Main App Content
const AppContent = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const { isAuthenticated } = useAuth();

  // Handle Electron menu events
  useEffect(() => {
    if (window.electronAPI) {
      const handleImportProducts = () => {
        // Handle import products from menu
        console.log('Import products triggered from menu');
      };

      const handleExportReport = () => {
        // Handle export report from menu
        console.log('Export report triggered from menu');
      };

      window.electronAPI.onImportProducts(handleImportProducts);
      window.electronAPI.onExportReport(handleExportReport);

      return () => {
        window.electronAPI.removeAllListeners('import-products');
        window.electronAPI.removeAllListeners('export-report');
      };
    }
  }, []);

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <Layout>
      <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(!sidebarOpen)} />
      <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <Box component="main" sx={{ flexGrow: 1, p: 3, overflow: 'auto' }}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/products" element={<Products />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/sales-orders" element={<SalesOrders />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Box>
      </Box>
    </Layout>
  );
};

// Main App Component
const App = () => {
  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <AuthProvider>
        <InventoryProvider>
          <Router>
            <CssBaseline />
            <AppContent />
          </Router>
        </InventoryProvider>
      </AuthProvider>
    </LocalizationProvider>
  );
};

export default App;
