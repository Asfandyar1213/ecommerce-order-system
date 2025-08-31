# E-commerce Order Processing System
  
This is a modern e-commerce order processing system built with React, TypeScript, and Tailwind CSS. The system implements a sophisticated workflow for order processing with real-time status tracking and retry mechanisms.

## Project structure
  
The frontend code is in the `src` directory and is built with [Vite](https://vitejs.dev/).
  
The application uses local storage for data persistence and includes a mock data service that simulates backend operations.

## Features

- **Product Catalog**: Browse products with inventory management
- **Shopping Cart**: Add/remove products with quantity selection
- **Order Processing**: Multi-step checkout with form validation
- **Real-time Tracking**: Live order status updates with progress tracking
- **Order History**: View and manage all orders
- **Workflow Simulation**: Simulated order processing workflow with delays

## Technology Stack

- **Frontend**: React 19 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: React Hooks (useState, useEffect)
- **Data Persistence**: Local Storage
- **Notifications**: Sonner toast notifications

## Development

`npm run dev` will start the development server.

## Building for Production

`npm run build` will create an optimized production build.

## Data Service

The application includes a comprehensive data service (`src/services/dataService.ts`) that:
- Manages products and inventory
- Handles order creation and processing
- Simulates workflow steps (inventory check, payment processing, shipping)
- Provides real-time updates through polling
- Persists data in local storage

## Order Workflow

The system simulates a complete order processing workflow:
1. **Inventory Check** → Verify product availability
2. **Payment Processing** → Process payment with retry logic
3. **Shipping Calculation** → Calculate shipping costs
4. **Order Completion** → Finalize order

All workflow steps include realistic delays and error handling to demonstrate the system's robustness.
