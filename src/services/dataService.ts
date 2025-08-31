// Mock data service to replace Convex backend

export interface Product {
  id: string;
  name: string;
  price: number;
  inventory: number;
  description: string;
}

export interface OrderItem {
  productId: string;
  quantity: number;
  price: number;
}

export interface ShippingAddress {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface Order {
  id: string;
  customerEmail: string;
  customerName: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  shippingAddress: ShippingAddress;
  shippingCost?: number;
  paymentMethod: string;
  errorMessage?: string;
  retryCount?: number;
  createdAt: Date;
}

export interface OrderLog {
  id: string;
  orderId: string;
  activity: string;
  status: 'started' | 'completed' | 'failed';
  message: string;
  details?: any;
  createdAt: Date;
}

// Mock products data
const mockProducts: Product[] = [
  {
    id: "1",
    name: "Wireless Headphones",
    price: 99.99,
    inventory: 50,
    description: "High-quality wireless headphones with noise cancellation",
  },
  {
    id: "2",
    name: "Smartphone Case",
    price: 24.99,
    inventory: 100,
    description: "Durable protective case for smartphones",
  },
  {
    id: "3",
    name: "Bluetooth Speaker",
    price: 79.99,
    inventory: 30,
    description: "Portable Bluetooth speaker with excellent sound quality",
  },
  {
    id: "4",
    name: "USB-C Cable",
    price: 12.99,
    inventory: 200,
    description: "Fast charging USB-C cable, 6ft length",
  },
  {
    id: "5",
    name: "Laptop Stand",
    price: 45.99,
    inventory: 25,
    description: "Adjustable aluminum laptop stand for better ergonomics",
  },
];

// Local storage keys
const ORDERS_KEY = 'ecommerce_orders';
const ORDER_LOGS_KEY = 'ecommerce_order_logs';

// Helper functions
const getOrders = (): Order[] => {
  const stored = localStorage.getItem(ORDERS_KEY);
  return stored ? JSON.parse(stored).map((order: any) => ({
    ...order,
    createdAt: new Date(order.createdAt)
  })) : [];
};

const saveOrders = (orders: Order[]) => {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

const getOrderLogs = (): OrderLog[] => {
  const stored = localStorage.getItem(ORDER_LOGS_KEY);
  return stored ? JSON.parse(stored).map((log: any) => ({
    ...log,
    createdAt: new Date(log.createdAt)
  })) : [];
};

const saveOrderLogs = (logs: OrderLog[]) => {
  localStorage.setItem(ORDER_LOGS_KEY, JSON.stringify(logs));
};

// Data service functions
export const dataService = {
  // Products
  getProducts: (): Product[] => {
    return [...mockProducts];
  },

  getProduct: (id: string): Product | undefined => {
    return mockProducts.find(p => p.id === id);
  },

  updateInventory: (productId: string, quantity: number): number => {
    const product = mockProducts.find(p => p.id === productId);
    if (product && product.inventory >= quantity) {
      product.inventory -= quantity;
      return product.inventory;
    }
    throw new Error("Insufficient inventory");
  },

  // Orders
  createOrder: (orderData: Omit<Order, 'id' | 'createdAt'>): string => {
    const orders = getOrders();
    const newOrder: Order = {
      ...orderData,
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      status: 'pending'
    };
    
    orders.push(newOrder);
    saveOrders(orders);
    
    // Simulate order processing
    setTimeout(() => {
      dataService.processOrder(newOrder.id);
    }, 1000);
    
    return newOrder.id;
  },

  getOrder: (id: string): Order | undefined => {
    const orders = getOrders();
    return orders.find(o => o.id === id);
  },

  getOrders: (): Order[] => {
    return getOrders();
  },

  updateOrderStatus: (orderId: string, status: string, updates?: Partial<Order>) => {
    const orders = getOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
      orders[orderIndex] = { ...orders[orderIndex], status, ...updates };
      saveOrders(orders);
    }
  },

  // Order logs
  addOrderLog: (logData: Omit<OrderLog, 'id' | 'createdAt'>) => {
    const logs = getOrderLogs();
    const newLog: OrderLog = {
      ...logData,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    
    logs.push(newLog);
    saveOrderLogs(logs);
  },

  getOrderLogs: (orderId: string): OrderLog[] => {
    const logs = getOrderLogs();
    return logs.filter(log => log.orderId === orderId);
  },

  // Order processing simulation
  processOrder: async (orderId: string) => {
    const order = dataService.getOrder(orderId);
    if (!order) return;

    // Step 1: Inventory check
    dataService.addOrderLog({
      orderId,
      activity: 'inventory_check',
      status: 'started',
      message: 'Starting inventory check'
    });

    dataService.updateOrderStatus(orderId, 'inventory_checking');

    try {
      // Simulate inventory check
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Check inventory
      for (const item of order.items) {
        const product = dataService.getProduct(item.productId);
        if (!product || product.inventory < item.quantity) {
          throw new Error(`Insufficient inventory for ${product?.name || 'product'}`);
        }
      }

      // Reserve inventory
      for (const item of order.items) {
        dataService.updateInventory(item.productId, item.quantity);
      }

      dataService.addOrderLog({
        orderId,
        activity: 'inventory_check',
        status: 'completed',
        message: 'Inventory confirmed'
      });

      dataService.updateOrderStatus(orderId, 'inventory_confirmed');

      // Step 2: Payment processing
      dataService.addOrderLog({
        orderId,
        activity: 'payment_processing',
        status: 'started',
        message: 'Starting payment processing'
      });

      dataService.updateOrderStatus(orderId, 'payment_processing');

      await new Promise(resolve => setTimeout(resolve, 3000));

      // Simulate payment failure (10% chance)
      if (Math.random() < 0.1) {
        throw new Error('Payment declined by bank');
      }

      dataService.addOrderLog({
        orderId,
        activity: 'payment_processing',
        status: 'completed',
        message: 'Payment confirmed'
      });

      dataService.updateOrderStatus(orderId, 'payment_confirmed');

      // Step 3: Shipping calculation
      dataService.addOrderLog({
        orderId,
        activity: 'shipping_calculation',
        status: 'started',
        message: 'Calculating shipping cost'
      });

      dataService.updateOrderStatus(orderId, 'shipping_calculating');

      await new Promise(resolve => setTimeout(resolve, 1500));

      let shippingCost = 5.99;
      if (order.totalAmount > 100) {
        shippingCost = 0;
      } else if (order.totalAmount > 50) {
        shippingCost = 2.99;
      }

      if (order.shippingAddress.country !== "US") {
        shippingCost += 15.00;
      }

      dataService.addOrderLog({
        orderId,
        activity: 'shipping_calculation',
        status: 'completed',
        message: `Shipping cost calculated: $${shippingCost}`
      });

      dataService.updateOrderStatus(orderId, 'shipping_confirmed', { shippingCost });

      // Complete order
      dataService.addOrderLog({
        orderId,
        activity: 'order_completion',
        status: 'completed',
        message: 'Order processing completed successfully'
      });

      dataService.updateOrderStatus(orderId, 'completed');

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      dataService.addOrderLog({
        orderId,
        activity: 'workflow_error',
        status: 'failed',
        message: errorMessage
      });

      dataService.updateOrderStatus(orderId, 'failed', { errorMessage });
    }
  }
}; 