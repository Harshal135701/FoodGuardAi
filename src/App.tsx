import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { FoodGuardProvider } from './context/FoodGuardContext';
import { AnalyticsPage } from './pages/Analytics/AnalyticsPage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { FifoPage } from './pages/FIFO/FifoPage';
import { InventoryPage } from './pages/Inventory/InventoryPage';
import { LabInventoryPage } from './pages/LabInventory/LabInventoryPage';
import { NotificationsPage } from './pages/Notifications/NotificationsPage';
import { OCRScannerPage } from './pages/OCRScanner/OCRScannerPage';
import { SensorMonitoringPage } from './pages/SensorMonitoring/SensorMonitoringPage';
import { SettingsPage } from './pages/Settings/SettingsPage';
import { ShelfLifePage } from './pages/ShelfLife/ShelfLifePage';
import { WarehouseHeatMapPage } from './pages/WarehouseHeatMap/WarehouseHeatMapPage';

export function App() {
  return (
    <FoodGuardProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/ocr-scanner" element={<OCRScannerPage />} />
            <Route path="/sensors" element={<SensorMonitoringPage />} />
            <Route path="/shelf-life" element={<ShelfLifePage />} />
            <Route path="/warehouse-heatmap" element={<WarehouseHeatMapPage />} />
            <Route path="/fifo" element={<FifoPage />} />
            <Route path="/lab-inventory" element={<LabInventoryPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </FoodGuardProvider>
  );
}

export default App;
