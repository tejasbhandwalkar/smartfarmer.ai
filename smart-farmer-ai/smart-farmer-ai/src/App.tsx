import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { BottomNav } from './components/BottomNav';
import { DatabaseModal } from './components/DatabaseModal';

import { DashboardPage } from './pages/DashboardPage';
import { MyFarmsPage } from './pages/MyFarmsPage';
import { PlotsPage } from './pages/PlotsPage';
import { CropsPage } from './pages/CropsPage';
import { WorkersPage } from './pages/WorkersPage';
import { TasksPage } from './pages/TasksPage';
import { IrrigationPage } from './pages/IrrigationPage';
import { FinancePage } from './pages/FinancePage';
import { MachineryPage } from './pages/MachineryPage';
import { InventoryPage } from './pages/InventoryPage';
import { CropHealthPage } from './pages/CropHealthPage';
import { HarvestSalesPage } from './pages/HarvestSalesPage';
import { WeatherPage } from './pages/WeatherPage';
import { AIAdvisorPage } from './pages/AIAdvisorPage';
import { CropScannerPage } from './pages/CropScannerPage';
import { MarketIntelligencePage } from './pages/MarketIntelligencePage';
import { MarketComparisonPage } from './pages/MarketComparisonPage';
import { BuyersPage } from './pages/BuyersPage';
import { FpoCollectivePage } from './pages/FpoCollectivePage';
import { ReportsPage } from './pages/ReportsPage';
import { SettingsPage } from './pages/SettingsPage';

export function App() {
  const [isDbModalOpen, setIsDbModalOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans selection:bg-emerald-600 selection:text-white">
          <Header
            onOpenDbModal={() => setIsDbModalOpen(true)}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
            isSidebarOpen={isSidebarOpen}
          />

          <div className="flex-1 flex max-w-[1440px] w-full mx-auto">
            <Sidebar
              isOpen={isSidebarOpen}
              onClose={() => setIsSidebarOpen(false)}
              onOpenDbModal={() => setIsDbModalOpen(true)}
            />

            <main className="flex-1 px-3 sm:px-6 lg:px-8 py-5 min-w-0">
              <Routes>
                <Route path="/" element={<DashboardPage />} />
                <Route path="/farms" element={<MyFarmsPage />} />
                <Route path="/crops" element={<CropsPage />} />
                <Route path="/ai-advisor" element={<AIAdvisorPage />} />
                <Route path="/crop-scanner" element={<CropScannerPage />} />
                <Route path="/market-intelligence" element={<MarketIntelligencePage />} />
                <Route path="/market-comparison" element={<MarketComparisonPage />} />
                <Route path="/buyers" element={<BuyersPage />} />
                <Route path="/fpo" element={<FpoCollectivePage />} />
                <Route path="/workers" element={<WorkersPage />} />
                <Route path="/irrigation" element={<IrrigationPage />} />
                <Route path="/machinery" element={<MachineryPage />} />
                <Route path="/finance" element={<FinancePage />} />
                <Route path="/weather" element={<WeatherPage />} />
                <Route path="/harvest-sales" element={<HarvestSalesPage />} />
                <Route path="/reports" element={<ReportsPage />} />
                <Route
                  path="/settings"
                  element={<SettingsPage onOpenDbModal={() => setIsDbModalOpen(true)} />}
                />
                {/* Preserved operational routes */}
                <Route path="/plots" element={<PlotsPage />} />
                <Route path="/tasks" element={<TasksPage />} />
                <Route path="/inventory" element={<InventoryPage />} />
                <Route path="/crop-health" element={<CropHealthPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>

          <BottomNav onOpenMoreMenu={() => setIsSidebarOpen(true)} />

          <DatabaseModal
            isOpen={isDbModalOpen}
            onClose={() => setIsDbModalOpen(false)}
          />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
