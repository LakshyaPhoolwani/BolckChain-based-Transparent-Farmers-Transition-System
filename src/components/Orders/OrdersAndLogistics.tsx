import React, { useState, useEffect } from 'react';
import { Package, Truck, Clock, CheckCircle, AlertCircle, DollarSign, MapPin, Calendar, Navigation, Thermometer, Droplet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Order } from '../../types';
import { orderAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import toast from 'react-hot-toast';

interface LogisticsEvent {
  id: string;
  timestamp: Date;
  location: string;
  status: string;
  description: string;
  temperature?: number;
  humidity?: number;
}

interface OrderWithLogistics extends Order {
  currentLocation?: string;
  destination?: string;
  estimatedDelivery?: Date;
  logisticsEvents?: LogisticsEvent[];
}

export const OrdersAndLogistics: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [orders, setOrders] = useState<OrderWithLogistics[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithLogistics | null>(null);
  const [activeTab, setActiveTab] = useState<'orders' | 'logistics'>('orders');

  useEffect(() => {
    fetchOrders();
  }, [user]);

  const fetchOrders = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const fetchedOrders = await orderAPI.getOrders(user.id);
      
      // Add mock logistics data
      const ordersWithLogistics: OrderWithLogistics[] = fetchedOrders.map(order => ({
        ...order,
        currentLocation: order.status === 'delivered' ? 'Delivered' : 'Delhi Distribution Center',
        destination: 'Mumbai Retail Store',
        estimatedDelivery: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        logisticsEvents: [
          {
            id: 'event-1',
            timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
            location: 'Origin Farm',
            status: 'picked_up',
            description: 'Product picked up from farm',
            temperature: 25,
            humidity: 60,
          },
          {
            id: 'event-2',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            location: 'Delhi Distribution Center',
            status: 'arrived',
            description: 'Arrived at distribution center',
            temperature: 22,
            humidity: 55,
          },
          {
            id: 'event-3',
            timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
            location: 'Delhi Distribution Center',
            status: 'in_transit',
            description: 'Out for delivery',
            temperature: 24,
            humidity: 58,
          },
        ],
      }));
      
      setOrders(ordersWithLogistics);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      shipped: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || colors.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'confirmed':
        return <CheckCircle className="w-4 h-4" />;
      case 'shipped':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <Package className="w-4 h-4" />;
      case 'cancelled':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: Order['status']) => {
    try {
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      ));
      toast.success(`Order status updated to ${newStatus}`);
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const updateLocation = async (orderId: string, newLocation: string) => {
    try {
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { 
              ...order, 
              currentLocation: newLocation,
              logisticsEvents: [
                ...(order.logisticsEvents || []),
                {
                  id: `event-${Date.now()}`,
                  timestamp: new Date(),
                  location: newLocation,
                  status: 'location_updated',
                  description: `Location updated to ${newLocation}`,
                  temperature: Math.round(20 + Math.random() * 10),
                  humidity: Math.round(50 + Math.random() * 30),
                }
              ]
            }
          : order
      ));
      toast.success('Location updated successfully');
    } catch (error) {
      toast.error('Failed to update location');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-2 text-gray-600">Loading orders...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Orders & Logistics</h2>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-600">
            {orders.length} orders found
          </div>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setActiveTab('orders')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'orders'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Orders
            </button>
            <button
              onClick={() => setActiveTab('logistics')}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                activeTab === 'logistics'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Logistics
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Orders/Logistics List */}
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`bg-white rounded-xl shadow-sm border border-gray-200 p-6 cursor-pointer transition-all duration-200 hover:shadow-md ${
                  selectedOrder?.id === order.id ? 'ring-2 ring-green-500' : ''
                }`}
                onClick={() => setSelectedOrder(order)}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Order #{order.id.slice(-8)}</h3>
                    <p className="text-sm text-gray-600">Product ID: {order.productId}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(order.status)}
                    <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>
                </div>

                {activeTab === 'orders' ? (
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <Package className="w-4 h-4 mr-2" />
                      <span>Qty: {order.quantity}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <DollarSign className="w-4 h-4 mr-2" />
                      <span>₹{order.totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        Payment: {order.paymentStatus}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>Current: {order.currentLocation}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Navigation className="w-4 h-4 mr-2" />
                      <span>Destination: {order.destination}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Clock className="w-4 h-4 mr-2" />
                      <span>ETA: {order.estimatedDelivery?.toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Package className="w-4 h-4 mr-2" />
                      <span>{order.logisticsEvents?.length || 0} tracking events</span>
                    </div>
                  </div>
                )}

                {user?.role !== 'consumer' && (
                  <div className="flex space-x-2">
                    {activeTab === 'orders' && (
                      <>
                        {order.status === 'pending' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order.id, 'confirmed');
                            }}
                            className="bg-blue-600 text-white px-3 py-1 text-sm rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            Confirm
                          </button>
                        )}
                        {order.status === 'confirmed' && user?.role === 'distributor' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order.id, 'shipped');
                            }}
                            className="bg-purple-600 text-white px-3 py-1 text-sm rounded-lg hover:bg-purple-700 transition-colors"
                          >
                            Ship
                          </button>
                        )}
                        {order.status === 'shipped' && user?.role === 'retailer' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              updateOrderStatus(order.id, 'delivered');
                            }}
                            className="bg-green-600 text-white px-3 py-1 text-sm rounded-lg hover:bg-green-700 transition-colors"
                          >
                            Mark Delivered
                          </button>
                        )}
                      </>
                    )}
                    {activeTab === 'logistics' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const newLocation = prompt('Enter new location:');
                          if (newLocation) {
                            updateLocation(order.id, newLocation);
                          }
                        }}
                        className="bg-blue-600 text-white px-3 py-1 text-sm rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Update Location
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {orders.length === 0 && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Orders Found</h3>
              <p className="text-gray-600">Orders will appear here once they are created.</p>
            </div>
          )}
        </div>

        {/* Order/Logistics Details */}
        <div className="lg:col-span-1">
          {selectedOrder ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                {activeTab === 'orders' ? 'Order Details' : 'Logistics Timeline'}
              </h3>
              
              {activeTab === 'orders' ? (
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium text-gray-700">Order ID</label>
                    <p className="text-sm text-gray-900">{selectedOrder.id}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Product ID</label>
                    <p className="text-sm text-gray-900">{selectedOrder.productId}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Quantity</label>
                    <p className="text-sm text-gray-900">{selectedOrder.quantity} units</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Total Amount</label>
                    <p className="text-lg font-bold text-gray-900">₹{selectedOrder.totalAmount.toLocaleString()}</p>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-700">Created Date</label>
                    <p className="text-sm text-gray-900">{new Date(selectedOrder.createdAt).toLocaleDateString()}</p>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">Status</span>
                      <span className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedOrder.status)}`}>
                        {selectedOrder.status}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedOrder.logisticsEvents?.map((event, index) => (
                    <div key={event.id} className="relative">
                      {index < (selectedOrder.logisticsEvents?.length || 0) - 1 && (
                        <div className="absolute left-4 top-8 w-0.5 h-8 bg-gray-200"></div>
                      )}
                      <div className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                          <div className="w-3 h-3 bg-blue-600 rounded-full"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-gray-900">{event.description}</p>
                            <span className="text-xs text-gray-500">
                              {event.timestamp.toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 flex items-center mt-1">
                            <MapPin className="w-3 h-3 mr-1" />
                            {event.location}
                          </p>
                          {(event.temperature || event.humidity) && (
                            <div className="flex space-x-4 mt-2 text-xs text-gray-500">
                              {event.temperature && (
                                <span className="flex items-center">
                                  <Thermometer className="w-3 h-3 mr-1" />
                                  {event.temperature}°C
                                </span>
                              )}
                              {event.humidity && (
                                <span className="flex items-center">
                                  <Droplet className="w-3 h-3 mr-1" />
                                  {event.humidity}%
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          ) : (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
              <Package className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600">Select an order to view details</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};