import { useState, useEffect } from "react";
import { toast } from "sonner";
import { dataService, Product } from "../services/dataService";

interface ProductCatalogProps {
  onAddToCart: (productId: string, quantity: number, name: string, price: number) => void;
  cart: Array<{
    productId: string;
    quantity: number;
    name: string;
    price: number;
  }>;
  onRemoveFromCart: (productId: string) => void;
}

export function ProductCatalog({ onAddToCart, cart, onRemoveFromCart }: ProductCatalogProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);

  useEffect(() => {
    // Load products from data service
    const loadProducts = () => {
      const productList = dataService.getProducts();
      setProducts(productList);
    };
    
    loadProducts();
  }, []);

  if (products.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
        </div>
      </div>
    );
  }

  const handleAddToCart = (productId: string, name: string, price: number) => {
    const quantity = quantities[productId] || 1;
    onAddToCart(productId, quantity, name, price);
    setQuantities(prev => ({ ...prev, [productId]: 1 }));
    toast.success(`Added ${quantity} ${name}(s) to cart`, {
      icon: "🛒",
      duration: 2000,
    });
  };

  const getCartQuantity = (productId: string) => {
    return cart.find(item => item.productId === productId)?.quantity || 0;
  };

  const cartTotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
      {/* Products Grid */}
      <div className="xl:col-span-3">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
            Featured Products
          </h2>
          <div className="text-sm text-gray-500 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full">
            {products.length} products available
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, index) => (
            <div 
              key={product.id} 
              className={`group bg-white/80 backdrop-blur-sm rounded-3xl shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-white/20 overflow-hidden animate-fadeInUp`}
              style={{ animationDelay: `${index * 100}ms` }}
              onMouseEnter={() => setHoveredProduct(product.id)}
              onMouseLeave={() => setHoveredProduct(null)}
            >
              {/* Product Image Placeholder */}
              <div className="h-48 bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 relative overflow-hidden">
                <div className="absolute inset-0 bg-black/10 group-hover:bg-black/5 transition-all duration-300"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-6xl opacity-20 group-hover:opacity-30 transition-opacity duration-300">
                    {product.name.includes('Headphones') ? '🎧' :
                     product.name.includes('Case') ? '📱' :
                     product.name.includes('Speaker') ? '🔊' :
                     product.name.includes('Cable') ? '🔌' :
                     product.name.includes('Stand') ? '💻' : '📦'}
                  </div>
                </div>
                {product.inventory < 10 && (
                  <div className="absolute top-4 right-4 bg-red-500 text-white text-xs px-3 py-1 rounded-full animate-pulse">
                    Low Stock
                  </div>
                )}
              </div>

              <div className="p-6">
                <h3 className="text-xl font-bold mb-2 group-hover:text-blue-600 transition-colors duration-300">
                  {product.name}
                </h3>
                <p className="text-gray-600 mb-4 text-sm leading-relaxed">
                  {product.description}
                </p>
                
                <div className="flex justify-between items-center mb-6">
                  <span className="text-3xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    ${product.price.toFixed(2)}
                  </span>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Stock</div>
                    <div className={`font-semibold ${product.inventory < 10 ? 'text-red-500' : 'text-green-600'}`}>
                      {product.inventory}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 mb-6">
                  <label className="text-sm font-medium text-gray-700">Qty:</label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max={product.inventory}
                      value={quantities[product.id] || 1}
                      onChange={(e) => setQuantities(prev => ({
                        ...prev,
                        [product.id]: parseInt(e.target.value) || 1
                      }))}
                      className="w-20 px-3 py-2 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300 text-center font-semibold"
                    />
                  </div>
                </div>
                
                <button
                  onClick={() => handleAddToCart(product.id, product.name, product.price)}
                  disabled={product.inventory === 0}
                  className={`w-full py-3 px-6 rounded-2xl font-semibold transition-all duration-300 transform ${
                    product.inventory === 0
                      ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                      : "bg-gradient-to-r from-blue-500 to-purple-600 text-white hover:from-blue-600 hover:to-purple-700 hover:scale-105 shadow-lg hover:shadow-xl"
                  }`}
                >
                  {product.inventory === 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                
                {getCartQuantity(product.id) > 0 && (
                  <div className="mt-3 text-center">
                    <span className="inline-flex items-center gap-2 bg-green-100 text-green-800 text-sm px-4 py-2 rounded-full animate-pulse">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      {getCartQuantity(product.id)} in cart
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Enhanced Shopping Cart */}
      <div className="xl:col-span-1">
        <div className="sticky top-8">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 overflow-hidden">
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                🛒 Shopping Cart
              </h3>
              <p className="text-blue-100 mt-1">
                {cart.length} {cart.length === 1 ? 'item' : 'items'}
              </p>
            </div>
            
            <div className="p-6">
              {cart.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-6xl mb-4 opacity-20">🛒</div>
                  <p className="text-gray-500 mb-4">Your cart is empty</p>
                  <p className="text-sm text-gray-400">Add some products to get started!</p>
                </div>
              ) : (
                <>
                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                    {cart.map((item, index) => (
                      <div 
                        key={item.productId} 
                        className="flex items-center gap-3 p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all duration-300 animate-slideInRight"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center text-white font-bold">
                          {item.quantity}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-800 truncate">{item.name}</div>
                          <div className="text-sm text-gray-500">
                            ${item.price.toFixed(2)} each
                          </div>
                          <div className="text-sm font-semibold text-green-600">
                            ${(item.price * item.quantity).toFixed(2)}
                          </div>
                        </div>
                        <button
                          onClick={() => onRemoveFromCart(item.productId)}
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl transition-all duration-300"
                        >
                          🗑️
                        </button>
                      </div>
                    ))}
                  </div>
                  
                  <div className="border-t border-gray-200 pt-6">
                    <div className="flex justify-between items-center text-2xl font-bold mb-4">
                      <span>Total:</span>
                      <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                        ${cartTotal.toFixed(2)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500 text-center">
                      Shipping calculated at checkout
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
