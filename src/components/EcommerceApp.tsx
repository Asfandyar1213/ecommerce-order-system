import { useState } from "react";
import { ProductCatalog } from "./ProductCatalog";
import { OrderForm } from "./OrderForm";
import { OrderStatus } from "./OrderStatus";
import { OrderHistory } from "./OrderHistory";

type View = "catalog" | "order" | "status" | "history";

export function EcommerceApp() {
  const [currentView, setCurrentView] = useState<View>("catalog");
  const [selectedProducts, setSelectedProducts] = useState<Array<{
    productId: string;
    quantity: number;
    name: string;
    price: number;
  }>>([]);
  const [currentOrderId, setCurrentOrderId] = useState<string | null>(null);

  const addToCart = (productId: string, quantity: number, name: string, price: number) => {
    setSelectedProducts(prev => {
      const existing = prev.find(p => p.productId === productId);
      if (existing) {
        return prev.map(p => 
          p.productId === productId 
            ? { ...p, quantity: p.quantity + quantity }
            : p
        );
      }
      return [...prev, { productId, quantity, name, price }];
    });
  };

  const removeFromCart = (productId: string) => {
    setSelectedProducts(prev => prev.filter(p => p.productId !== productId));
  };

  const clearCart = () => {
    setSelectedProducts([]);
  };

  const handleOrderCreated = (orderId: string) => {
    setCurrentOrderId(orderId);
    clearCart();
    setCurrentView("status");
  };

  const cartCount = selectedProducts.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header with animated gradient */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent mb-4 animate-pulse">
            Modern E-Commerce
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience seamless shopping with real-time order processing
          </p>
        </div>

        {/* Navigation with modern design */}
        <nav className="flex flex-wrap justify-center gap-4 mb-12">
          <button
            onClick={() => setCurrentView("catalog")}
            className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
              currentView === "catalog"
                ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg shadow-blue-500/25"
                : "bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white hover:shadow-lg border border-gray-200"
            }`}
          >
            <span className="flex items-center gap-2">
              🛍️ Products
              {cartCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 animate-bounce">
                  {cartCount}
                </span>
              )}
            </span>
            {currentView === "catalog" && (
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500 to-purple-600 opacity-20 animate-pulse"></div>
            )}
          </button>

          <button
            onClick={() => setCurrentView("order")}
            className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
              currentView === "order"
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-500/25"
                : "bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white hover:shadow-lg border border-gray-200"
            } ${selectedProducts.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={selectedProducts.length === 0}
          >
            <span className="flex items-center gap-2">
              💳 Checkout
            </span>
          </button>

          <button
            onClick={() => setCurrentView("status")}
            className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
              currentView === "status"
                ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/25"
                : "bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white hover:shadow-lg border border-gray-200"
            } ${!currentOrderId ? "opacity-50 cursor-not-allowed" : ""}`}
            disabled={!currentOrderId}
          >
            <span className="flex items-center gap-2">
              📦 Order Status
            </span>
          </button>

          <button
            onClick={() => setCurrentView("history")}
            className={`group relative px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${
              currentView === "history"
                ? "bg-gradient-to-r from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/25"
                : "bg-white/80 backdrop-blur-sm text-gray-700 hover:bg-white hover:shadow-lg border border-gray-200"
            }`}
          >
            <span className="flex items-center gap-2">
              📋 Order History
            </span>
          </button>
        </nav>

        {/* Content with smooth transitions */}
        <div className="transition-all duration-500 ease-in-out">
          {currentView === "catalog" && (
            <div className="animate-fadeIn">
              <ProductCatalog 
                onAddToCart={addToCart}
                cart={selectedProducts}
                onRemoveFromCart={removeFromCart}
              />
            </div>
          )}
          
          {currentView === "order" && (
            <div className="animate-slideInUp">
              <OrderForm 
                selectedProducts={selectedProducts}
                onOrderCreated={handleOrderCreated}
                onBack={() => setCurrentView("catalog")}
              />
            </div>
          )}
          
          {currentView === "status" && currentOrderId && (
            <div className="animate-fadeIn">
              <OrderStatus orderId={currentOrderId} />
            </div>
          )}
          
          {currentView === "history" && (
            <div className="animate-slideInRight">
              <OrderHistory onViewOrder={(orderId) => {
                setCurrentOrderId(orderId);
                setCurrentView("status");
              }} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
