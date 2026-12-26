import React from "react";
import { MotionConfig } from "framer-motion";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/Layout";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { LoginPage, RegisterPage } from "./pages/AuthPages";
import { CartPage } from "./pages/CartPage";
import { ConfirmOrderPage } from "./pages/ConfirmOrderPage";
import { DiscoverPage } from "./pages/DiscoverPage";
import { GenieDashboardPage } from "./pages/GenieDashboardPage";
import { GroupOrderPage } from "./pages/GroupOrderPage";
import { LandingPage } from "./pages/LandingPage";
import { MenuPage } from "./pages/MenuPage";
import { OrdersPage } from "./pages/OrdersPage";
import { ProfilePage } from "./pages/ProfilePage";

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center texture-cocoa text-sm font-semibold text-gold">
        Loading Twiggy Genie...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  return <AppShell>{children}</AppShell>;
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/group/:shareCode" element={<GroupOrderPage />} />
            <Route
              path="/app"
              element={
                <Protected>
                  <GenieDashboardPage />
                </Protected>
              }
            />
            <Route
              path="/discover"
              element={
                <Protected>
                  <DiscoverPage />
                </Protected>
              }
            />
            <Route
              path="/restaurants/:id"
              element={
                <Protected>
                  <MenuPage />
                </Protected>
              }
            />
            <Route
              path="/cart"
              element={
                <Protected>
                  <CartPage />
                </Protected>
              }
            />
            <Route
              path="/confirm"
              element={
                <Protected>
                  <ConfirmOrderPage />
                </Protected>
              }
            />
            <Route
              path="/orders"
              element={
                <Protected>
                  <OrdersPage />
                </Protected>
              }
            />
            <Route
              path="/profile"
              element={
                <Protected>
                  <ProfilePage />
                </Protected>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
      </LanguageProvider>
    </MotionConfig>
  );
}

export default App;
