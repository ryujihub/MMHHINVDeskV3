import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  Alert,
  Snackbar
} from '@mui/material';
import { Add as AddIcon, Visibility as ViewIcon } from '@mui/icons-material';
import { useInventory } from '../contexts/InventoryContext';
import { useAuth } from '../contexts/AuthContext';

const SalesOrders = () => {
  const { products, addSale, getSales, updateSale } = useInventory();
  const { user } = useAuth();
  const [sales, setSales] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [viewDialog, setViewDialog] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    customerName: '',
    items: [{ productId: '', quantity: 1, price: 0 }],
    paymentMethod: 'cash',
    notes: ''
  });

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      const salesData = await getSales();
      setSales(salesData);
    } catch (error) {
      console.error('Error loading sales:', error);
      setSnackbar({ open: true, message: 'Error loading sales', severity: 'error' });
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Auto-calculate price if product is selected
    if (field === 'productId') {
      const product = products.find(p => p.id === value);
      if (product) {
        newItems[index].price = product.sellingPrice || product.price || 0;
      }
    }
    
    setFormData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1, price: 0 }]
    }));
  };

  const removeItem = (index) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const calculateTotal = () => {
    return formData.items.reduce((total, item) => {
      const product = products.find(p => p.id === item.productId);
      if (product) {
        return total + (item.quantity * (item.price || product.sellingPrice || product.price || 0));
      }
      return total;
    }, 0);
  };

  const handleSubmit = async () => {
    try {
      // Validate form
      if (!formData.customerName || formData.items.length === 0) {
        setSnackbar({ open: true, message: 'Please fill in all required fields', severity: 'error' });
        return;
      }

      // Check if all items have products selected
      if (formData.items.some(item => !item.productId)) {
        setSnackbar({ open: true, message: 'Please select products for all items', severity: 'error' });
        return;
      }

      // Check stock availability
      for (const item of formData.items) {
        const product = products.find(p => p.id === item.productId);
        if (product && product.currentStock < item.quantity) {
          setSnackbar({ 
            open: true, 
            message: `Insufficient stock for ${product.name}. Available: ${product.currentStock}`, 
            severity: 'error' 
          });
          return;
        }
      }

      const saleData = {
        ...formData,
        total: calculateTotal(),
        date: new Date().toISOString(),
        userId: user?.uid,
        status: 'completed'
      };

      await addSale(saleData);
      
      setSnackbar({ open: true, message: 'Sale recorded successfully!', severity: 'success' });
      setOpenDialog(false);
      setFormData({
        customerName: '',
        items: [{ productId: '', quantity: 1, price: 0 }],
        paymentMethod: 'cash',
        notes: ''
      });
      loadSales();
    } catch (error) {
      console.error('Error recording sale:', error);
      setSnackbar({ open: true, message: 'Error recording sale', severity: 'error' });
    }
  };

  const handleViewSale = (sale) => {
    setSelectedSale(sale);
    setViewDialog(true);
  };



  const getCustomerName = (sale) => {
    // Handle both old format (customerId) and new format (customerName)
    if (sale.customerName && sale.customerName.trim()) {
      return sale.customerName.trim();
    }
    if (sale.customerId) {
      // For old sales, show a generic message
      return 'Customer (Legacy)';
    }
    return 'No Customer Name';
  };

  const getProductName = (productId) => {
    const product = products.find(p => p.id === productId);
    return product ? product.name : 'Unknown Product';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-PH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold' }}>
          Sales Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Record Sale
        </Button>
      </Box>

      {/* Sales Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Sales Today
              </Typography>
              <Typography variant="h5" component="h2">
                ₱{sales
                  .filter(sale => new Date(sale.date).toDateString() === new Date().toDateString())
                  .reduce((sum, sale) => sum + sale.total, 0)
                  .toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Sales This Month
              </Typography>
              <Typography variant="h5" component="h2">
                ₱{sales
                  .filter(sale => {
                    const saleDate = new Date(sale.date);
                    const now = new Date();
                    return saleDate.getMonth() === now.getMonth() && 
                           saleDate.getFullYear() === now.getFullYear();
                  })
                  .reduce((sum, sale) => sum + sale.total, 0)
                  .toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Sales
              </Typography>
              <Typography variant="h5" component="h2">
                {sales.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Typography color="textSecondary" gutterBottom>
                Total Revenue
              </Typography>
              <Typography variant="h5" component="h2">
                ₱{sales.reduce((sum, sale) => sum + sale.total, 0).toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Sales Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>
            Recent Sales
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Date</TableCell>
                  <TableCell>Customer</TableCell>
                  <TableCell>Items</TableCell>
                  <TableCell>Total</TableCell>
                  <TableCell>Payment</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell>{formatDate(sale.date)}</TableCell>
                                         <TableCell>
                       {getCustomerName(sale)}
                       {sale.customerId && !sale.customerName && (
                         <Chip 
                           label="Legacy" 
                           size="small" 
                           color="warning" 
                           sx={{ ml: 1 }}
                         />
                       )}
                     </TableCell>
                    <TableCell>
                      {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}
                    </TableCell>
                    <TableCell>₱{sale.total.toFixed(2)}</TableCell>
                    <TableCell>
                      <Chip 
                        label={sale.paymentMethod} 
                        size="small" 
                        color={sale.paymentMethod === 'cash' ? 'success' : 'primary'}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip 
                        label={sale.status} 
                        size="small" 
                        color={sale.status === 'completed' ? 'success' : 'warning'}
                      />
                    </TableCell>
                    <TableCell>
                      <IconButton onClick={() => handleViewSale(sale)} size="small">
                        <ViewIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Record Sale Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Record New Sale</DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Customer Name *"
                value={formData.customerName}
                onChange={(e) => handleInputChange('customerName', e.target.value)}
                margin="normal"
                required
                placeholder="Enter customer name"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Payment Method</InputLabel>
                <Select
                  value={formData.paymentMethod}
                  onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                  label="Payment Method"
                >
                  <MenuItem value="cash">Cash</MenuItem>
                  <MenuItem value="card">Card</MenuItem>
                  <MenuItem value="gcash">GCash</MenuItem>
                  <MenuItem value="bank_transfer">Bank Transfer</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Notes"
                multiline
                rows={2}
                value={formData.notes}
                onChange={(e) => handleInputChange('notes', e.target.value)}
              />
            </Grid>
            
            {/* Items Section */}
            <Grid item xs={12}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Items
              </Typography>
              {formData.items.map((item, index) => (
                <Grid container spacing={2} key={index} sx={{ mb: 2 }}>
                  <Grid item xs={12} sm={4}>
                    <FormControl fullWidth required>
                      <InputLabel>Product</InputLabel>
                      <Select
                        value={item.productId}
                        onChange={(e) => handleItemChange(index, 'productId', e.target.value)}
                        label="Product"
                      >
                        {products.map((product) => (
                          <MenuItem key={product.id} value={product.id}>
                            {product.name} (Stock: {product.currentStock})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="Quantity"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 1)}
                      inputProps={{ min: 1 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={3}>
                    <TextField
                      fullWidth
                      label="Price"
                      type="number"
                      value={item.price}
                      onChange={(e) => handleItemChange(index, 'price', parseFloat(e.target.value) || 0)}
                      inputProps={{ min: 0, step: 0.01 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={2}>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => removeItem(index)}
                      disabled={formData.items.length === 1}
                    >
                      Remove
                    </Button>
                  </Grid>
                </Grid>
              ))}
              <Button variant="outlined" onClick={addItem} sx={{ mt: 1 }}>
                Add Item
              </Button>
            </Grid>

            <Grid item xs={12}>
              <Typography variant="h6" align="right">
                Total: ₱{calculateTotal().toFixed(2)}
              </Typography>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            Record Sale
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Sale Dialog */}
      <Dialog open={viewDialog} onClose={() => setViewDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Sale Details</DialogTitle>
        <DialogContent>
          {selectedSale && (
            <Box>
              <Grid container spacing={2} sx={{ mb: 2 }}>
                                 <Grid item xs={6}>
                   <Typography variant="subtitle2" color="textSecondary">Customer:</Typography>
                   <Typography variant="body1">{getCustomerName(selectedSale)}</Typography>
                 </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">Date:</Typography>
                  <Typography variant="body1">{formatDate(selectedSale.date)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">Payment Method:</Typography>
                  <Typography variant="body1">{selectedSale.paymentMethod}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" color="textSecondary">Status:</Typography>
                  <Typography variant="body1">{selectedSale.status}</Typography>
                </Grid>
              </Grid>
              
              {selectedSale.notes && (
                <Box sx={{ mb: 2 }}>
                  <Typography variant="subtitle2" color="textSecondary">Notes:</Typography>
                  <Typography variant="body1">{selectedSale.notes}</Typography>
                </Box>
              )}

              <Typography variant="h6" sx={{ mb: 2 }}>Items:</Typography>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Product</TableCell>
                      <TableCell>Quantity</TableCell>
                      <TableCell>Price</TableCell>
                      <TableCell>Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {selectedSale.items.map((item, index) => (
                      <TableRow key={index}>
                        <TableCell>{getProductName(item.productId)}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>₱{item.price.toFixed(2)}</TableCell>
                        <TableCell>₱{(item.quantity * item.price).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              
              <Typography variant="h6" align="right" sx={{ mt: 2 }}>
                Total: ₱{selectedSale.total.toFixed(2)}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialog(false)}>Close</Button>
          <Button 
            onClick={async () => {
              // Allow editing customer name for old sales
              if (selectedSale && !selectedSale.customerName && selectedSale.customerId) {
                const newCustomerName = prompt('Enter customer name for this sale:');
                if (newCustomerName && newCustomerName.trim()) {
                  try {
                    await updateSale(selectedSale.id, { 
                      customerName: newCustomerName.trim(),
                      customerId: null // Remove old customerId reference
                    });
                    setSnackbar({ 
                      open: true, 
                      message: 'Customer name updated successfully!', 
                      severity: 'success' 
                    });
                    setViewDialog(false);
                    loadSales(); // Refresh the sales data
                  } catch (error) {
                    setSnackbar({ 
                      open: true, 
                      message: 'Error updating customer name', 
                      severity: 'error' 
                    });
                  }
                }
              }
            }}
            variant="outlined"
            disabled={!selectedSale || selectedSale.customerName}
          >
            Update Customer Name
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SalesOrders;
