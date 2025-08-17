import React, { useState, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Snackbar
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FileUpload as UploadIcon,
  FileDownload as DownloadIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { DataGrid } from '@mui/x-data-grid';
import { useInventory } from '../contexts/InventoryContext.js';
import { useAuth } from '../contexts/AuthContext.js';

const Products = () => {
  const { products, categories, loading, addProduct, updateProduct, deleteProduct } = useInventory();
  const { hasPermission } = useAuth();
  
  // Debug logging
  console.log('Products loaded:', products);
  console.log('Categories loaded:', categories);

  console.log('Loading state:', loading);
  
  const [openDialog, setOpenDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: '',
    
    price: '',
    sellingPrice: '',
    cost: '',
    currentStock: '',
    reorderPoint: '',
    unit: '',
    description: '',
    location: ''
  });

  // Filtered products based on search
  const filteredProducts = useMemo(() => {
    if (!searchQuery) return products;
    const query = searchQuery.toLowerCase();
    return products.filter(product =>
      (product.name && product.name.toLowerCase().includes(query)) ||
      (product.sku && product.sku.toLowerCase().includes(query)) ||
      (product.productCode && product.productCode.toLowerCase().includes(query)) ||
      (product.category && product.category.toLowerCase().includes(query))
    );
  }, [products, searchQuery]);

  // Define handler functions first
  const handleEdit = (product) => {
    console.log('Editing product:', product);
    handleOpenDialog(product);
  };

  const handleDelete = (productId) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      deleteProduct(productId);
      setSnackbar({
        open: true,
        message: 'Product deleted successfully',
        severity: 'success'
      });
    }
  };

  // DataGrid columns
  const columns = [
    { 
      field: 'sku', 
      headerName: 'Product Code', 
      width: 120,
      valueGetter: (params) => params.row.productCode || params.row.sku || ''
    },
    { field: 'name', headerName: 'Product Name', width: 200 },
    { field: 'category', headerName: 'Category', width: 130 },

    { 
      field: 'price', 
      headerName: 'Cost Price', 
      width: 100,
      valueFormatter: (params) => {
        if (params.value == null || params.value === undefined) return '₱0.00';
        return `₱${Number(params.value).toFixed(2)}`;
      }
    },
    { 
      field: 'sellingPrice', 
      headerName: 'Selling Price', 
      width: 120,
      valueFormatter: (params) => {
        if (params.value == null || params.value === undefined) return '₱0.00';
        return `₱${Number(params.value).toFixed(2)}`;
      }
    },
    { 
      field: 'cost', 
      headerName: 'Cost', 
      width: 100,
      valueFormatter: (params) => {
        if (params.value == null || params.value === undefined) return '₱0.00';
        return `₱${Number(params.value).toFixed(2)}`;
      }
    },
    { field: 'currentStock', headerName: 'Current Stock', width: 100 },
    { field: 'unit', headerName: 'Unit', width: 80 },
    { 
      field: 'status', 
      headerName: 'Status', 
      width: 120,
      renderCell: (params) => {
        const stock = params.row.currentStock || 0;
        const reorderPoint = params.row.reorderPoint || 0;
        let color = 'default';
        let label = 'In Stock';
        
        if (stock === 0) {
          color = 'error';
          label = 'Out of Stock';
        } else if (stock <= reorderPoint) {
          color = 'warning';
          label = 'Low Stock';
        }
        
        return <Chip label={label} color={color} size="small" />;
      }
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Box>
          {hasPermission('edit') && (
            <Tooltip title="Edit">
              <IconButton
                size="small"
                onClick={() => handleEdit(params.row)}
                color="primary"
              >
                <EditIcon />
              </IconButton>
            </Tooltip>
          )}
          {hasPermission('all') && (
            <Tooltip title="Delete">
              <IconButton
                size="small"
                onClick={() => handleDelete(params.row.id)}
                color="error"
              >
                <DeleteIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      )
    }
  ];

  const handleOpenDialog = (product = null) => {
    if (product) {
      setEditingProduct(product);
      // Map productCode to sku for the form if it exists
      setFormData({
        ...product,
        sku: product.productCode || product.sku || ''
      });
    } else {
      setEditingProduct(null);
      setFormData({
        name: '',
        sku: '',
        category: '',
        price: '',
        sellingPrice: '',
        cost: '',
        currentStock: '',
        reorderPoint: '',
        unit: '',
        description: '',
        location: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingProduct(null);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    // Validation
    if (!formData.name || !formData.category) {
      setSnackbar({
        open: true,
        message: 'Please fill in all required fields (Name, Category)',
        severity: 'error'
      });
      return;
    }

    // Auto-generate product code if not provided
    let finalProductCode = formData.sku;
    if (!finalProductCode) {
      const timestamp = Date.now().toString().slice(-6);
      const prefix = formData.name.substring(0, 3).toUpperCase();
      const categoryPrefix = formData.category ? formData.category.substring(0, 2).toUpperCase() : '';
      finalProductCode = `${categoryPrefix}${prefix}${timestamp}`;
    }

    // Check if product code already exists (for new products)
    if (!editingProduct) {
      const existingProduct = products.find(p => p.sku === finalProductCode);
      if (existingProduct) {
        setSnackbar({
          open: true,
          message: 'Product code already exists. Please use a different code.',
          severity: 'error'
        });
        return;
      }
    }

    // Prepare data with proper type conversion and field mapping
    const productData = {
      ...formData,
      sku: finalProductCode,
      productCode: finalProductCode, // Add the Firebase field
      price: formData.price ? Number(formData.price) : 0,
      sellingPrice: formData.sellingPrice ? Number(formData.sellingPrice) : 0,
      cost: formData.cost ? Number(formData.cost) : 0,
      currentStock: formData.currentStock ? Number(formData.currentStock) : 0,
      reorderPoint: formData.reorderPoint ? Number(formData.reorderPoint) : 0
    };

    try {
      if (editingProduct) {
        updateProduct(editingProduct.id, productData);
        setSnackbar({
          open: true,
          message: 'Product updated successfully',
          severity: 'success'
        });
      } else {
        addProduct(productData);
        setSnackbar({
          open: true,
          message: 'Product added successfully',
          severity: 'success'
        });
      }
      handleCloseDialog();
    } catch (error) {
      console.error('Error saving product:', error);
      setSnackbar({
        open: true,
        message: 'An error occurred while saving the product',
        severity: 'error'
      });
    }
  };

  const handleImport = () => {
    // Implement CSV/Excel import functionality
    if (window.electronAPI) {
      window.electronAPI.selectFile({
        title: 'Select CSV/Excel file to import',
        filters: [
          { name: 'CSV Files', extensions: ['csv'] },
          { name: 'Excel Files', extensions: ['xlsx', 'xls'] }
        ]
      }).then(result => {
        if (!result.canceled && result.filePaths.length > 0) {
          // Handle file import
          console.log('Import file:', result.filePaths[0]);
        }
      });
    }
  };

  const handleExport = () => {
    // Implement export functionality
    if (window.electronAPI) {
      window.electronAPI.saveFile({
        title: 'Export Products',
        filters: [
          { name: 'CSV Files', extensions: ['csv'] },
          { name: 'Excel Files', extensions: ['xlsx'] }
        ]
      }).then(result => {
        if (!result.canceled) {
          // Handle file export
          console.log('Export file:', result.filePath);
        }
      });
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 1 }}>
            Products
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Manage your inventory products and categories
          </Typography>
        </Box>
        {hasPermission('edit') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            sx={{ backgroundColor: '#3b82f6' }}
          >
            Add Product
          </Button>
        )}
      </Box>

      {/* Search and Actions Bar */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={handleImport}
                >
                  Import
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={handleExport}
                >
                  Export
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Products DataGrid */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                Loading products...
              </Typography>
            </Box>
          ) : filteredProducts.length === 0 ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body1" color="text.secondary">
                {searchQuery ? 'No products found matching your search.' : 'No products available. Add your first product to get started!'}
              </Typography>
            </Box>
          ) : (
            <DataGrid
              rows={filteredProducts}
              columns={columns}
              pageSize={10}
              rowsPerPageOptions={[10, 25, 50]}
              disableSelectionOnClick
              autoHeight
              sx={{
                '& .MuiDataGrid-cell': {
                  borderBottom: '1px solid #e5e7eb'
                },
                '& .MuiDataGrid-columnHeaders': {
                  backgroundColor: '#f8fafc',
                  borderBottom: '2px solid #e5e7eb'
                }
              }}
            />
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Product Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingProduct ? 'Edit Product' : 'Add New Product'}
        </DialogTitle>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Product Name *"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                margin="normal"
                required
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Product Code"
                value={formData.sku}
                onChange={(e) => handleInputChange('sku', e.target.value)}
                margin="normal"
                placeholder="e.g., HAM001, SCR002 (auto-generated if empty)"
                helperText="Leave empty to auto-generate a unique product code"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth margin="normal" required>
                <InputLabel>Category</InputLabel>
                <Select
                  value={formData.category}
                  onChange={(e) => handleInputChange('category', e.target.value)}
                  label="Category"
                >
                  {categories.map((category) => (
                    <MenuItem key={category.id} value={category.name}>
                      {category.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Price (₱)"
                type="number"
                value={formData.price}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || isNaN(value)) {
                    handleInputChange('price', '');
                  } else {
                    handleInputChange('price', parseFloat(value));
                  }
                }}
                margin="normal"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Selling Price (₱)"
                type="number"
                value={formData.sellingPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || isNaN(value)) {
                    handleInputChange('sellingPrice', '');
                  } else {
                    handleInputChange('sellingPrice', parseFloat(value));
                  }
                }}
                margin="normal"
                inputProps={{ min: 0, step: 0.01 }}
                helperText="Price to sell to customers"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Cost (₱)"
                type="number"
                value={formData.cost}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || isNaN(value)) {
                    handleInputChange('cost', '');
                  } else {
                    handleInputChange('cost', parseFloat(value));
                  }
                }}
                margin="normal"
                inputProps={{ min: 0, step: 0.01 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Current Stock"
                type="number"
                value={formData.currentStock}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || isNaN(value)) {
                    handleInputChange('currentStock', '');
                  } else {
                    handleInputChange('currentStock', parseInt(value));
                  }
                }}
                margin="normal"
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Reorder Point"
                type="number"
                value={formData.reorderPoint}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || isNaN(value)) {
                    handleInputChange('reorderPoint', '');
                  } else {
                    handleInputChange('reorderPoint', parseInt(value));
                  }
                }}
                margin="normal"
                inputProps={{ min: 0 }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Unit"
                value={formData.unit}
                onChange={(e) => handleInputChange('unit', e.target.value)}
                margin="normal"
                placeholder="e.g., piece, set, kg"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Location"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                margin="normal"
                placeholder="e.g., A1-B2"
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                margin="normal"
                multiline
                rows={3}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingProduct ? 'Update' : 'Add'} Product
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Products;
