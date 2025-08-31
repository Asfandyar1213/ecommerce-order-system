import { useState, useEffect } from "react";
import { dataService, Order } from "../services/dataService";

interface OrderHistoryProps {
  onViewOrder: (orderId: string) => void;
}

export function OrderHistory({ onViewOrder }: OrderHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    const loadOrders = () => {
      const orderList = dataService.getOrders();
      setOrders(orderList);
    };
    
    loadOrders();
    
    // Set up polling for real-time updates
    const interval = setInterval(loadOrders, 3000);
    
    return () => clearInterval(interval);
  }, []);

  if (orders.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-8xl mb-6 opacity-20">📋</div>
        <h3 className="text-2xl font-bold text-gray-600 mb-4">No Orders Yet</h3>
        <p className="text-gray-500">Start shopping to see your orders here!</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-gradient-to-r from-green-100 to-emerald-100";
      case "failed":
      case "inventory_failed":
      case "payment_failed":
        return "text-red-600 bg-gradient-to-r from-red-100 to-pink-100";
      case "pending":
        return "text-gray-600 bg-gradient-to-r from-gray-100 to-slate-100";
      default:
        return "text-blue-600 bg-gradient-to-r from-blue-100 to-indigo-100";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return "✅";
      case "failed":
      case "inventory_failed":
      case "payment_failed": return "❌";
      case "pending": return "⏳";
      default: return "🔄";
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
          Order History
        </h2>
        <p className="text-xl text-gray-600">Track all your orders in one place</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {orders.map((order, index) => (
          <div 
            key={order.id}
            className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 animate-fadeInUp"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-6 text-white">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold">#{order.id.slice(-8)}</h3>
                  <p className="text-blue-100 text-sm">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(order.status)} border border-white/20`}>
                  {getStatusIcon(order.status)} {order.status.replace(/_/g, " ")}
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-gray-800 flex items-center gap-2">
                    👤 {order.customerName}
                  </h4>
                  <p className="text-sm text-gray-600 truncate">{order.customerEmail}</p>
                </div>

                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-sm text-gray-500">Items:</span>
                    <span className="ml-2 font-semibold">
                      {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Total:</div>
                    <div className="text-xl font-bold text-green-600">
                      ${(order.totalAmount + (order.shippingCost || 0)).toFixed(2)}
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-2xl">
                  <div className="text-sm text-gray-600 mb-2">Shipping to:</div>
                  <div className="text-sm font-medium">
                    {order.shippingAddress.city}, {order.shippingAddress.state}
                  </div>
                </div>

                <button
                  onClick={() => onViewOrder(order.id)}
                  className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-2xl font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                >
                  View Details →
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
