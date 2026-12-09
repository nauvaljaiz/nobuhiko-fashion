import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { StoreProvider, useStore } from './context/StoreContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { StorefrontView } from './components/StorefrontView';
import { CatalogView } from './components/CatalogView';
import { ShippingCalculatorView } from './components/ShippingCalculatorView';
import { OrderHistoryView } from './components/OrderHistoryView';
import { ProfileView } from './components/ProfileView';
import { AdminPortalView } from './components/AdminPortalView';
import { ProductDetailView } from './components/ProductDetailView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { LiveChatWidget } from './components/LiveChatWidget';
import { ToastStack } from './components/ToastStack';
import { Footer } from './components/Footer';

function AppShell() {
  const { activeView, isAdminPortalRoute } = useStore();

  if (isAdminPortalRoute) {
    return (
      <>
        <AdminPortalView />
        <ToastStack />
      </>
    );
  }

  const isCatalogView = activeView === 'catalog';

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-[#FFFBF9] text-[#2D2226]">
      {!isCatalogView && <Navbar />}

      <main className="flex-1 w-full">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeView === 'store' && <StorefrontView />}
            {activeView === 'catalog' && <CatalogView />}
            {activeView === 'product' && <ProductDetailView />}
            {activeView === 'shipping' && <ShippingCalculatorView />}
            {activeView === 'orders' && <OrderHistoryView />}
            {activeView === 'profile' && <ProfileView />}
          </motion.div>
        </AnimatePresence>
      </main>

      {!isCatalogView && <Footer />}

      {/* Overlays & Interactive Drawers */}
      <CartDrawer />
      <CheckoutModal />
      <LiveChatWidget />
      <ToastStack />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <AppShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
