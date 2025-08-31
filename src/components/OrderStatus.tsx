import { useEffect, useState } from "react";
import { dataService, Order, OrderLog } from "../services/dataService";

interface OrderStatusProps {
  orderId: string;
}

export function OrderStatus({ orderId }: OrderStatusProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [logs, setLogs] = useState<OrderLog[]>([]);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Load order data
    const loadOrderData = () => {
      const orderData = dataService.getOrder(orderId);
      const orderLogs = dataService.getOrderLogs(orderId);
      
      if (orderData) {
        setOrder(orderData);
        setLogs(orderLogs);
        
        // Calculate progress
        const statusProgress = {
          "pending": 10,
          "inventory_checking": 25,
          "inventory_confirmed": 40,
          "payment_processing": 60,
          "payment_confirmed": 75,
          "shipping_calculating": 85,
          "shipping_confirmed": 95,
          "completed": 100,
          "failed": 0,
          "inventory_failed": 0,
          "payment_failed": 0,
        };
        setProgress(statusProgress[orderData.status as keyof typeof statusProgress] || 0);
      }
    };

    loadOrderData();
    
    // Set up polling for real-time updates
    const interval = setInterval(loadOrderData, 2000);
    
    return () => clearInterval(interval);
  }, [orderId]);

  if (!order || logs.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="relative">
          <div className="w-20 h-20 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 w-20 h-20 border-4 border-transparent border-t-purple-600 rounded-full animate-spin animate-reverse"></div>
        </div>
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
      case "inventory_checking": return "📦";
      case "inventory_confirmed": return "✅";
      case "payment_processing": return "💳";
      case "payment_confirmed": return "✅";
      case "shipping_calculating": return "🚚";
      case "shipping_confirmed": return "📦";
      default: return "🔄";
    }
  };

  const getStatusDescription = (status: string) => {
    switch (status) {
      case "pending":
        return "Order received and queued for processing";
      case "inventory_checking":
        return "Checking product availability";
      case "inventory_confirmed":
        return "Products reserved successfully";
      case "inventory_failed":
        return "Insufficient inventory available";
      case "payment_processing":
        return "Processing payment";
      case "payment_confirmed":
        return "Payment processed successfully";
      case "payment_failed":
        return "Payment processing failed";
      case "shipping_calculating":
        return "Calculating shipping costs";
      case "shipping_confirmed":
        return "Shipping arranged";
      case "completed":
        return "Order completed successfully";
      case "failed":
        return "Order processing failed";
      case "cancelled":
        return "Order cancelled";
      default:
        return status;
    }
  };

  const totalWithShipping = order.totalAmount + (order.shippingCost || 0);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header with Progress */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-purple-600 p-8 text-white">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h2 className="text-4xl font-bold mb-2">Order #{orderId.slice(-8)}</h2>
              <p className="text-blue-100">Placed on {new Date(order.createdAt).toLocaleString()}</p>
            </div>
            <div className={`px-6 py-3 rounded-2xl text-lg font-bold ${getStatusColor(order.status)} border-2 border-white/20`}>
              {getStatusIcon(order.status)} {order.status.replace(/_/g, " ").toUpperCase()}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Progress</span>
              <span>{progress}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-3">
              <div 
                className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Order Details */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-2xl">
              <h3 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                👤 Customer Details
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="font-medium">Name:</span>
                  <span>{order.customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Email:</span>
                  <span className="truncate ml-2">{order.customerEmail}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium">Payment:</span>
                  <span>{order.paymentMethod.replace(/_/g, " ")}</span>
                </div>
                {order.retryCount && order.retryCount > 0 && (
                  <div className="flex justify-between">
                    <span className="font-medium">Retries:</span>
                    <span className="text-orange-600">{order.retryCount}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl">
              <h3 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                🏠 Shipping Address
              </h3>
              <div className="text-sm space-y-1">
                <div className="font-medium">{order.shippingAddress.street}</div>
                <div>{order.shippingAddress.city}, {order.shippingAddress.state}</div>
                <div>{order.shippingAddress.zipCode}</div>
                <div className="font-medium">{order.shippingAddress.country}</div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 p-6 rounded-2xl">
              <h3 className="text-xl font-bold mb-4 text-gray-800 flex items-center gap-2">
                💰 Order Summary
              </h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>${order.totalAmount.toFixed(2)}</span>
                </div>
                {order.shippingCost !== undefined && (
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>${order.shippingCost.toFixed(2)}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span className="text-green-600">${totalWithShipping.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
        <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
          📦 Order Items
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {order.items.map((item, index) => (
            <div 
              key={index}
              className="bg-gradient-to-br from-gray-50 to-blue-50 p-6 rounded-2xl animate-slideInUp"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center text-white text-xl">
                  📦
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-gray-800">Product ID: {item.productId.slice(-8)}</div>
                  <div className="text-sm text-gray-600">Qty: {item.quantity} × ${item.price.toFixed(2)}</div>
                  <div className="font-bold text-green-600">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Processing Timeline */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
        <h3 className="text-2xl font-bold mb-6 text-gray-800 flex items-center gap-2">
          ⏱️ Processing Timeline
        </h3>
        <div className="space-y-6">
          {logs.map((log, index) => (
            <div 
              key={log.id} 
              className="flex items-start gap-4 animate-slideInLeft"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold ${
                log.status === "completed" ? "bg-green-500 text-white" :
                log.status === "failed" ? "bg-red-500 text-white" : "bg-blue-500 text-white"
              }`}>
                {log.status === "completed" ? "✅" :
                 log.status === "failed" ? "❌" : "🔄"}
              </div>
              <div className="flex-1 bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-2xl">
                <div className="flex justify-between items-start mb-2">
                  <div className="font-bold text-gray-800 capitalize">
                    {log.activity.replace(/_/g, " ")}
                  </div>
                  <div className="text-xs text-gray-500 bg-white px-3 py-1 rounded-full">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </div>
                </div>
                <div className="text-gray-600">{log.message}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Status */}
      <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
        <h3 className="text-2xl font-bold mb-4 text-gray-800">Current Status</h3>
        <div className={`p-6 rounded-2xl ${getStatusColor(order.status)}`}>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{getStatusIcon(order.status)}</span>
            <span className="text-xl font-bold">{getStatusDescription(order.status)}</span>
          </div>
          {order.status === "payment_processing" && (
            <div className="text-sm mt-2 flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              This may take a few moments...
            </div>
          )}
          {order.status === "inventory_checking" && (
            <div className="text-sm mt-2 flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              Verifying product availability...
            </div>
          )}
          {order.status === "shipping_calculating" && (
            <div className="text-sm mt-2 flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
              Determining shipping costs...
            </div>
          )}
        </div>

        {/* Error Message */}
        {order.errorMessage && (
          <div className="mt-6 p-6 bg-gradient-to-r from-red-100 to-pink-100 border-2 border-red-200 rounded-2xl">
            <div className="flex items-center gap-3 mb-2">
              <span className="text-2xl">⚠️</span>
              <span className="text-red-800 font-bold text-lg">Error Details</span>
            </div>
            <div className="text-red-700">{order.errorMessage}</div>
          </div>
        )}
      </div>
    </div>
  );
}
