import { useState } from "react";
import { toast } from "sonner";
import { dataService } from "../services/dataService";

interface OrderFormProps {
  selectedProducts: Array<{
    productId: string;
    quantity: number;
    name: string;
    price: number;
  }>;
  onOrderCreated: (orderId: string) => void;
  onBack: () => void;
}

export function OrderForm({ selectedProducts, onOrderCreated, onBack }: OrderFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  const [formData, setFormData] = useState({
    customerName: "",
    customerEmail: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "US",
    paymentMethod: "credit_card",
  });

  const total = selectedProducts.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const orderId = dataService.createOrder({
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        items: selectedProducts.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
        shippingAddress: {
          street: formData.street,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: formData.country,
        },
        paymentMethod: formData.paymentMethod,
        totalAmount: total,
        status: 'pending'
      });

      toast.success("Order created successfully! 🎉", {
        duration: 4000,
      });
      onOrderCreated(orderId);
    } catch (error) {
      toast.error("Failed to create order: " + (error as Error).message, {
        duration: 5000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const nextStep = () => setCurrentStep(prev => Math.min(prev + 1, 3));
  const prevStep = () => setCurrentStep(prev => Math.max(prev - 1, 1));

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold transition-colors duration-300 group"
        >
          <span className="transform group-hover:-translate-x-1 transition-transform duration-300">←</span>
          Back to Products
        </button>
        <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Secure Checkout
        </h2>
        <div className="w-32"></div>
      </div>

      {/* Progress Steps */}
      <div className="flex justify-center mb-12">
        <div className="flex items-center space-x-8">
          {[1, 2, 3].map((step) => (
            <div key={step} className="flex items-center">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                currentStep >= step 
                  ? "bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg" 
                  : "bg-gray-200 text-gray-500"
              }`}>
                {step}
              </div>
              <div className={`ml-3 font-medium ${currentStep >= step ? "text-blue-600" : "text-gray-400"}`}>
                {step === 1 ? "Review" : step === 2 ? "Details" : "Payment"}
              </div>
              {step < 3 && (
                <div className={`w-16 h-1 mx-4 rounded-full transition-all duration-300 ${
                  currentStep > step ? "bg-gradient-to-r from-blue-500 to-purple-600" : "bg-gray-200"
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Order Summary - Always Visible */}
        <div className="lg:col-span-1">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 sticky top-8">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 p-6 text-white rounded-t-3xl">
              <h3 className="text-2xl font-bold flex items-center gap-2">
                📋 Order Summary
              </h3>
            </div>
            
            <div className="p-6">
              <div className="space-y-4 mb-6">
                {selectedProducts.map((item, index) => (
                  <div 
                    key={item.productId} 
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl animate-slideInRight"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">{item.name}</div>
                      <div className="text-sm text-gray-500">
                        ${item.price.toFixed(2)} × {item.quantity}
                      </div>
                    </div>
                    <div className="font-bold text-green-600">
                      ${(item.price * item.quantity).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="border-t border-gray-200 pt-6">
                <div className="flex justify-between text-lg font-semibold mb-2">
                  <span>Subtotal:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500 mb-4">
                  <span>Shipping:</span>
                  <span>Calculated at processing</span>
                </div>
                <div className="flex justify-between text-2xl font-bold">
                  <span>Total:</span>
                  <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
                    ${total.toFixed(2)}+
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Form Steps */}
        <div className="lg:col-span-2">
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-white/20 p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Review Items */}
              {currentStep === 1 && (
                <div className="animate-fadeIn">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">Review Your Items</h3>
                  <div className="space-y-4">
                    {selectedProducts.map((item, index) => (
                      <div 
                        key={item.productId}
                        className="flex items-center gap-4 p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl animate-slideInUp"
                        style={{ animationDelay: `${index * 100}ms` }}
                      >
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center text-white text-2xl">
                          {item.name.includes('Headphones') ? '🎧' :
                           item.name.includes('Case') ? '📱' :
                           item.name.includes('Speaker') ? '🔊' :
                           item.name.includes('Cable') ? '🔌' :
                           item.name.includes('Stand') ? '💻' : '📦'}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-lg text-gray-800">{item.name}</h4>
                          <p className="text-gray-600">Quantity: {item.quantity}</p>
                          <p className="text-green-600 font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end mt-8">
                    <button
                      type="button"
                      onClick={nextStep}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      Continue to Details →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Customer & Shipping Details */}
              {currentStep === 2 && (
                <div className="animate-fadeIn">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">Shipping Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          name="customerName"
                          required
                          value={formData.customerName}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                          placeholder="Enter your full name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          name="customerEmail"
                          required
                          value={formData.customerEmail}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                          placeholder="your@email.com"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Street Address *
                        </label>
                        <input
                          type="text"
                          name="street"
                          required
                          value={formData.street}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                          placeholder="123 Main Street"
                        />
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            City *
                          </label>
                          <input
                            type="text"
                            name="city"
                            required
                            value={formData.city}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:ring-blue-200 transition-all duration-300"
                            placeholder="City"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            State *
                          </label>
                          <input
                            type="text"
                            name="state"
                            required
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                            placeholder="State"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            ZIP Code *
                          </label>
                          <input
                            type="text"
                            name="zipCode"
                            required
                            value={formData.zipCode}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                            placeholder="12345"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Country *
                          </label>
                          <select
                            name="country"
                            required
                            value={formData.country}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-2xl focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-300"
                          >
                            <option value="US">United States</option>
                            <option value="CA">Canada</option>
                            <option value="UK">United Kingdom</option>
                            <option value="DE">Germany</option>
                            <option value="FR">France</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between mt-8">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-8 py-4 bg-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-300 transition-all duration-300"
                    >
                      ← Back
                    </button>
                    <button
                      type="button"
                      onClick={nextStep}
                      className="px-8 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                    >
                      Continue to Payment →
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Payment */}
              {currentStep === 3 && (
                <div className="animate-fadeIn">
                  <h3 className="text-2xl font-bold mb-6 text-gray-800">Payment Method</h3>
                  
                  <div className="mb-8">
                    <label className="block text-sm font-semibold text-gray-700 mb-4">
                      Select Payment Method *
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { value: "credit_card", label: "Credit Card", icon: "💳" },
                        { value: "debit_card", label: "Debit Card", icon: "💳" },
                        { value: "paypal", label: "PayPal", icon: "🅿️" },
                        { value: "apple_pay", label: "Apple Pay", icon: "🍎" },
                      ].map((method) => (
                        <label
                          key={method.value}
                          className={`flex items-center gap-3 p-4 border-2 rounded-2xl cursor-pointer transition-all duration-300 ${
                            formData.paymentMethod === method.value
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <input
                            type="radio"
                            name="paymentMethod"
                            value={method.value}
                            checked={formData.paymentMethod === method.value}
                            onChange={handleInputChange}
                            className="sr-only"
                          />
                          <span className="text-2xl">{method.icon}</span>
                          <span className="font-semibold">{method.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl mb-8">
                    <h4 className="font-bold text-green-800 mb-2">🔒 Secure Payment</h4>
                    <p className="text-green-700 text-sm">
                      Your payment information is encrypted and secure. This is a demo - no real payment will be processed.
                    </p>
                  </div>

                  <div className="flex justify-between">
                    <button
                      type="button"
                      onClick={prevStep}
                      className="px-8 py-4 bg-gray-200 text-gray-700 font-semibold rounded-2xl hover:bg-gray-300 transition-all duration-300"
                    >
                      ← Back
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-8 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold rounded-2xl hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : (
                        <>
                          🚀 Place Order - ${total.toFixed(2)}
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
