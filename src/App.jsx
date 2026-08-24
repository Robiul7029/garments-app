import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RoleProvider } from './context/RoleContext';
import { DataProvider } from './context/DataContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Salary from './pages/Salary';
import AuthScreen from './pages/AuthScreen';
import DataModule from './components/DataModule';
import { menu } from './config/menuConfig';

function AppShell() {
  const { user } = useAuth();
  if (!user) return <AuthScreen />;

  return (
    <RoleProvider>
      <DataProvider>
        <div className="app-shell">
          <Header />
          <div className="app-body">
            <Sidebar />
            <main className="app-content">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/salary" element={<Salary />} />
                {menu.map((cat) =>
                  cat.items.map((item) => (
                    <Route
                      key={item.key}
                      path={`/${cat.key}/${item.key}`}
                      element={<DataModule category={cat} item={item} />}
                    />
                  ))
                )}
              </Routes>
            </main>
          </div>
        </div>
      </DataProvider>
    </RoleProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
}
