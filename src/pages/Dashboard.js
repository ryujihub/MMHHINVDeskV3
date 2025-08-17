import React, { useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert
} from '@mui/material';
import {
  Inventory as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  AttachMoney as MoneyIcon,
  Add as AddIcon,
  Visibility as ViewIcon,
  AdminPanelSettings as AdminIcon
} from '@mui/icons-material';
import { useInventory } from '../contexts/InventoryContext.js';
import { useAuth } from '../contexts/AuthContext.js';
import { setupCurrentUserAsAdmin, checkCurrentUserRole } from '../utils/setupAdminUser.js';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const { products, categories, getLowStockProducts } = useInventory();
  const { user, isAdmin, getUserRole } = useAuth();
  const [adminSetupMessage, setAdminSetupMessage] = useState('');
  const [adminSetupSeverity, setAdminSetupSeverity] = useState('info');

  const lowStockProducts = getLowStockProducts();
  const totalValue = products.reduce((sum, product) => {
    const stock = Number(product.currentStock) || 0;
    // Use cost if available, otherwise fallback to price, then to 0
    const cost = Number(product.cost) || Number(product.price) || 0;
    const productValue = stock * cost;
    
    // Debug logging for products with issues
    if (isNaN(productValue)) {
      console.log('Product with calculation issue:', {
        name: product.name,
        currentStock: product.currentStock,
        cost: product.cost,
        price: product.price,
        calculatedValue: productValue
      });
    }
    
    return sum + productValue;
  }, 0);

  // Check if we have products but no total value (missing cost/price data)
  const hasProductsButNoValue = products.length > 0 && totalValue === 0;
  if (hasProductsButNoValue) {
    console.log('Warning: Products exist but Total Value is 0. Check if products have cost or price fields set.');
  }

  // Admin setup functions
  const handleSetupAdmin = async () => {
    try {
      const result = await setupCurrentUserAsAdmin();
      if (result.success) {
        setAdminSetupMessage('Successfully set as admin! Please refresh the page.');
        setAdminSetupSeverity('success');
      } else {
        setAdminSetupMessage(`Failed: ${result.message}`);
        setAdminSetupSeverity('error');
      }
    } catch (error) {
      setAdminSetupMessage(`Error: ${error.message}`);
      setAdminSetupSeverity('error');
    }
  };

  const handleCheckRole = async () => {
    try {
      const result = await checkCurrentUserRole();
      if (result.success) {
        setAdminSetupMessage(result.message);
        setAdminSetupSeverity('info');
      } else {
        setAdminSetupMessage(result.message);
        setAdminSetupSeverity('warning');
      }
    } catch (error) {
      setAdminSetupMessage(`Error: ${error.message}`);
      setAdminSetupSeverity('error');
    }
  };

  // Sample chart data - replace with actual data
  const stockData = [
    { name: 'Tools', value: products.filter(p => p.category === 'Tools').length },
    { name: 'Painting', value: products.filter(p => p.category === 'Painting').length },
    { name: 'Plumbing', value: products.filter(p => p.category === 'Plumbing').length },
    { name: 'Electrical', value: products.filter(p => p.category === 'Electrical').length },
    { name: 'Hardware', value: products.filter(p => p.category === 'Hardware').length }
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const StatCard = ({ title, value, subtitle, icon, color, action }) => (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: 2,
              backgroundColor: color,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white'
            }}
          >
            {icon}
          </Box>
          {action && (
            <Button size="small" variant="outlined" startIcon={<AddIcon />}>
              {action}
            </Button>
          )}
        </Box>
        <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', mb: 1 }}>
          {value}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="caption" color="text.secondary">
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Welcome back, {user?.name}! Here's an overview of your inventory system.
        </Typography>
        
        {/* Admin Setup Section */}
        {!isAdmin() && (
          <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              🔧 Admin Setup Required
            </Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
              Current Role: <strong>{getUserRole()}</strong> | 
              You need admin permissions to access all features.
            </Typography>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button 
                variant="contained" 
                color="primary" 
                startIcon={<AdminIcon />}
                onClick={handleSetupAdmin}
              >
                Set as Admin
              </Button>
              <Button 
                variant="outlined" 
                onClick={handleCheckRole}
              >
                Check Current Role
              </Button>
            </Box>
          </Box>
        )}
        
        {/* Admin Setup Messages */}
        {adminSetupMessage && (
          <Alert 
            severity={adminSetupSeverity} 
            sx={{ mt: 2 }}
            onClose={() => setAdminSetupMessage('')}
          >
            {adminSetupMessage}
          </Alert>
        )}
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Products"
            value={products.length}
            subtitle={`${categories.length} categories`}
            icon={<InventoryIcon />}
            color="#3b82f6"
            action="Add Product"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Total Value"
            value={`₱${isNaN(totalValue) ? '0.00' : totalValue.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            subtitle={`${products.filter(p => (Number(p.currentStock) || 0) > 0).length} stocked items`}
            icon={<MoneyIcon />}
            color="#10b981"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Low Stock Items"
            value={lowStockProducts.length}
            subtitle="Need reordering"
            icon={<WarningIcon />}
            color="#f59e0b"
            action="View All"
          />
        </Grid>

      </Grid>

      {/* Charts and Quick Actions */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Stock Distribution Chart */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
                Product Distribution by Category
              </Typography>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stockData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
                Quick Actions
              </Typography>
              
              {/* User Role Display */}
              <Box sx={{ mb: 2, p: 1, bgcolor: 'primary.50', borderRadius: 1 }}>
                <Typography variant="body2" color="primary.main" sx={{ fontWeight: 'bold' }}>
                  👤 User Role: {getUserRole().toUpperCase()}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {isAdmin() ? 'Full access to all features' : 'Limited access - contact admin'}
                </Typography>
              </Box>
              
              <List>
                <ListItem>
                  <ListItemIcon>
                    <AddIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="Add New Product" />
                </ListItem>
                <ListItem>
                  <ListItemIcon>
                    <ViewIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText primary="View Reports" />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Low Stock Alerts and Recent Activity */}
      <Grid container spacing={3}>
        {/* Low Stock Alerts */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <WarningIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                  Low Stock Alerts
                </Typography>
                <Chip
                  label={lowStockProducts.length}
                  color="warning"
                  size="small"
                  sx={{ ml: 'auto' }}
                />
              </Box>
              {lowStockProducts.length > 0 ? (
                <List dense>
                  {lowStockProducts.slice(0, 5).map((product) => (
                    <ListItem key={product.id} sx={{ px: 0 }}>
                                             <ListItemText
                         primary={product.name}
                         secondary={`Stock: ${product.currentStock} ${product.unit} • Reorder: ${product.reorderPoint}`}
                       />
                      <Chip
                        label="Reorder"
                        color="primary"
                        size="small"
                        variant="outlined"
                      />
                    </ListItem>
                  ))}
                </List>
              ) : (
                <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 2 }}>
                  All products are well stocked! 🎉
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 3, fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
              <List dense>
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    <TrendingUpIcon color="success" />
                  </ListItemIcon>
                  <ListItemText
                    primary="New product added: Paint Brush"
                    secondary="2 hours ago"
                  />
                </ListItem>
                <Divider />
                <ListItem sx={{ px: 0 }}>
                  <ListItemIcon>
                    <InventoryIcon color="warning" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Stock updated: Hammer"
                    secondary="2 days ago"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
