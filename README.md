# MMH Hardware Inventory Management System

A modern, desktop-based inventory management system built with React, Electron, and Material-UI for Metro Manila Hills Hardware.

## 🚀 Features

### Core Functionality
- **Full CRUD Operations**: Add, update, delete, and view products, categories, suppliers, and customers
- **Inventory Management**: Track stock levels, reorder points, and product locations
- **User Role Management**: Admin and Staff permissions with different access levels
- **Real-time Dashboard**: Overview of inventory status, low stock alerts, and key metrics

### Advanced Features
- **Bulk Import/Export**: CSV and Excel file support for data management
- **Search & Filtering**: Advanced search capabilities across all entities
- **Data Visualization**: Charts and graphs for inventory analytics
- **Responsive Design**: Modern UI that works on all screen sizes

### Desktop Application Benefits
- **Offline Capability**: Works without internet connection
- **Native Performance**: Fast and responsive desktop experience
- **File System Access**: Direct import/export of files
- **System Integration**: Native menus and system notifications

## 🛠️ Technology Stack

- **Frontend**: React 18, Material-UI (MUI)
- **Desktop**: Electron 27
- **Charts**: Recharts
- **Data Grid**: MUI X Data Grid
- **Date Handling**: date-fns
- **File Operations**: xlsx for Excel support

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (version 16 or higher)
- **npm** (comes with Node.js)
- **Git** (for cloning the repository)

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd mmh-hardware-inventory
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Development Mode
```bash
# Start the React development server and Electron
npm run electron-dev
```

### 4. Production Build
```bash
# Build the application for production
npm run build

# Package the application for distribution
npm run dist
```

## 🔐 Demo Accounts

The system comes with pre-configured demo accounts:

### Admin Account
- **Username**: `admin`
- **Password**: `admin123`
- **Permissions**: Full access to all features

### Staff Account
- **Username**: `staff`
- **Password**: `staff123`
- **Permissions**: View and edit access (no deletion)

## 📱 Application Structure

### Main Sections
1. **Dashboard** - Overview and key metrics
2. **Products** - Inventory management
3. **Categories** - Product categorization
4. **Suppliers** - Vendor management
5. **Customers** - Customer database
6. **Purchase Orders** - Incoming inventory
7. **Sales Orders** - Outgoing inventory
8. **Reports** - Analytics and insights
9. **Settings** - System configuration

### Key Components
- **Layout**: Responsive sidebar navigation
- **Data Grid**: Advanced table with sorting, filtering, and pagination
- **Forms**: Modal dialogs for data entry
- **Charts**: Visual data representation
- **Notifications**: Real-time alerts and status updates

## 🔧 Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
REACT_APP_APP_NAME=MMH Hardware Inventory
REACT_APP_VERSION=1.0.0
```

### Electron Configuration
The main Electron process is configured in `public/electron.js` with:
- Window size: 1400x900 (minimum: 1200x800)
- Security: Context isolation enabled
- Menu: Custom application menu with shortcuts

## 📊 Data Management

### Local Storage
- All data is stored locally using localStorage
- Data persists between application sessions
- No external database required

### Import/Export
- **Import**: CSV and Excel files (.csv, .xlsx, .xls)
- **Export**: Data export in multiple formats
- **Bulk Operations**: Handle large datasets efficiently

## 🎨 Customization

### Theme
The application uses Material-UI theming with:
- Primary color: Blue (#3b82f6)
- Secondary color: Pink (#dc004e)
- Custom component styling
- Responsive breakpoints

### Styling
- CSS-in-JS with Material-UI's `sx` prop
- Consistent spacing and typography
- Dark sidebar with light content area
- Modern card-based layout

## 🚀 Development

### Project Structure
```
src/
├── components/          # Reusable UI components
│   └── Layout/         # Layout components (Sidebar, Header)
├── contexts/           # React contexts (Auth, Inventory)
├── pages/              # Main application pages
├── App.js              # Main application component
└── index.js            # Application entry point

public/
├── electron.js         # Main Electron process
├── preload.js          # Preload script for security
└── index.html          # HTML template
```

### Adding New Features
1. Create new page components in `src/pages/`
2. Add routing in `src/App.js`
3. Update sidebar navigation in `src/components/Layout/Sidebar.js`
4. Add necessary context methods in `src/contexts/InventoryContext.js`

### Code Style
- Use functional components with hooks
- Follow Material-UI design patterns
- Implement proper error handling
- Add loading states for async operations

## 📦 Building for Distribution

### Windows
```bash
npm run dist
# Creates installer in dist/ folder
```

### macOS
```bash
npm run dist
# Creates .dmg file in dist/ folder
```

### Linux
```bash
npm run dist
# Creates AppImage in dist/ folder
```

## 🔒 Security Features

- **Context Isolation**: Secure communication between Electron and React
- **Permission System**: Role-based access control
- **Input Validation**: Form validation and sanitization
- **Secure Storage**: Local data storage with validation

## 🐛 Troubleshooting

### Common Issues

1. **Dependencies not installing**
   ```bash
   npm cache clean --force
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Electron not starting**
   - Check Node.js version (requires 16+)
   - Ensure all dependencies are installed
   - Check for port conflicts on 3000

3. **Build errors**
   - Clear build cache: `npm run build -- --reset-cache`
   - Check for syntax errors in components
   - Verify all imports are correct

### Debug Mode
```bash
# Start with developer tools
npm run electron-dev
# Developer tools will open automatically
```

## 📈 Performance Optimization

- **Lazy Loading**: Components load on demand
- **Memoization**: React.memo and useMemo for expensive operations
- **Virtual Scrolling**: Data grid handles large datasets efficiently
- **Local Storage**: Fast data access without network latency

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🔄 Updates

### Version 1.0.0
- Initial release with core inventory management
- Desktop application with Electron
- Material-UI based interface
- Local data storage
- Basic reporting and analytics

### Future Roadmap
- **v1.1**: Advanced reporting and analytics
- **v1.2**: Multi-user support and cloud sync
- **v1.3**: Mobile companion app
- **v2.0**: Advanced inventory optimization

---

**Built with ❤️ for Metro Manila Hills Hardware**
