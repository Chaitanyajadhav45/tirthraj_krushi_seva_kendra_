import React, { useState, useEffect } from 'react';
import { ShoppingCart, User as UserIcon, Menu, Search, MapPin, Phone, LogOut, Package, CheckCircle } from 'lucide-react';
import { PRODUCTS, SHOP_PHONE, SHOP_NAME, SHOP_LOCATION } from './constants';
import { Product, CartItem, User, ViewState, Order } from './types';
import AIChat from './components/AIChat';

// --- Sub-components defined here for file limits, normally would be separate ---

// 1. Auth Modal
const AuthModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onLogin: (user: User) => void;
}> = ({ isOpen, onClose, onLogin }) => {
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [formData, setFormData] = useState({ name: '', mobile: '', address: '' });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth
    const user: User = {
      name: isLoginMode ? 'Farmer John' : formData.name,
      mobile: formData.mobile,
      address: isLoginMode ? 'Rahuri, MH' : formData.address,
      isLoggedIn: true,
    };
    onLogin(user);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl">
        <h2 className="text-2xl font-bold text-emerald-800 mb-4 text-center">
          {isLoginMode ? 'Welcome Back' : 'Create Account'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Full Name</label>
              <input required type="text" className="w-full mt-1 p-2 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500" 
                value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700">Mobile Number</label>
            <input required type="tel" placeholder="98XXXXXXXX" className="w-full mt-1 p-2 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} />
          </div>
          {!isLoginMode && (
            <div>
              <label className="block text-sm font-medium text-gray-700">Delivery Address</label>
              <textarea required className="w-full mt-1 p-2 border rounded-lg focus:ring-emerald-500 focus:border-emerald-500"
                value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})}></textarea>
            </div>
          )}
          <button type="submit" className="w-full bg-emerald-600 text-white py-3 rounded-lg font-semibold hover:bg-emerald-700 transition">
            {isLoginMode ? 'Login' : 'Sign Up'}
          </button>
        </form>
        <div className="mt-4 text-center">
          <button type="button" onClick={() => setIsLoginMode(!isLoginMode)} className="text-emerald-600 text-sm hover:underline">
            {isLoginMode ? "New here? Create an account" : "Already have an account? Login"}
          </button>
        </div>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <span className="text-2xl">&times;</span>
        </button>
      </div>
    </div>
  );
};

// 2. Product Card
const ProductCard: React.FC<{
  product: Product;
  onAdd: (p: Product) => void;
}> = ({ product, onAdd }) => (
  <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow duration-300 flex flex-col h-full">
    <div className="h-48 overflow-hidden bg-gray-100 relative">
      <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 hover:scale-110" />
      <span className="absolute top-2 left-2 bg-emerald-100 text-emerald-800 text-xs px-2 py-1 rounded-full font-medium">
        {product.category}
      </span>
    </div>
    <div className="p-4 flex-1 flex flex-col">
      <h3 className="font-semibold text-gray-800 text-lg line-clamp-2 mb-1">{product.name}</h3>
      <p className="text-gray-500 text-sm mb-3 line-clamp-2 flex-1">{product.description}</p>
      <div className="flex items-center justify-between mt-auto">
        <span className="text-xl font-bold text-emerald-700">₹{product.price}</span>
        <button 
          onClick={() => onAdd(product)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg transition-colors flex items-center gap-1 text-sm font-medium"
        >
          <ShoppingCart size={16} /> Add
        </button>
      </div>
    </div>
  </div>
);

// 3. Main App
export default function App() {
  const [view, setView] = useState<ViewState>(ViewState.HOME);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);

  // Load user from local storage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('tk_user');
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckout = () => {
    if (!user) {
      setShowAuth(true);
      return;
    }

    // Create Order
    const newOrder: Order = {
      id: `ORD-${Date.now()}`,
      items: [...cart],
      total: cartTotal,
      date: new Date().toLocaleDateString(),
      status: 'Pending',
    };
    setOrders(prev => [newOrder, ...prev]);

    // Construct WhatsApp Message for Owner
    const itemsList = cart.map(i => `${i.name} (x${i.quantity})`).join('%0a');
    const message = `*New Order: ${newOrder.id}*%0a%0a*Customer:* ${user.name}%0a*Phone:* ${user.mobile}%0a*Address:* ${user.address}%0a%0a*Items:*%0a${itemsList}%0a%0a*Total: ₹${cartTotal}*`;
    
    // Open WhatsApp
    window.open(`https://wa.me/${SHOP_PHONE}?text=${message}`, '_blank');
    
    setCart([]);
    setView(ViewState.ORDERS);
    alert("Order placed successfully! WhatsApp has been opened to notify the owner.");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('tk_user');
    setView(ViewState.HOME);
  };

  const filteredProducts = PRODUCTS.filter(p => 
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      
      {/* Header */}
      <header className="sticky top-0 z-40 bg-emerald-700 text-white shadow-lg">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Logo / Brand */}
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(ViewState.HOME)}>
              <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-emerald-700 font-bold text-xl">
                TK
              </div>
              <div>
                <h1 className="font-bold text-lg leading-tight hidden sm:block">{SHOP_NAME}</h1>
                <p className="text-xs text-emerald-100 flex items-center gap-1">
                  <MapPin size={10} /> {SHOP_LOCATION}
                </p>
              </div>
            </div>

            {/* Search Bar (Hidden on super small screens) */}
            <div className="flex-1 max-w-md hidden md:block">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Search medicines, fertilizers..." 
                  className="w-full pl-10 pr-4 py-2 rounded-lg text-gray-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-4">
              <button 
                onClick={() => setView(ViewState.CART)}
                className="relative p-2 hover:bg-emerald-600 rounded-full transition-colors"
              >
                <ShoppingCart size={24} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-emerald-700">
                    {cartCount}
                  </span>
                )}
              </button>
              
              {user ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 hover:bg-emerald-600 px-3 py-1.5 rounded-lg transition-colors">
                    <UserIcon size={20} />
                    <span className="hidden sm:inline text-sm font-medium">{user.name.split(' ')[0]}</span>
                  </button>
                  {/* Dropdown */}
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-100 py-1 hidden group-hover:block text-gray-800 animate-fade-in z-50">
                     <button onClick={() => setView(ViewState.ORDERS)} className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-sm">My Orders</button>
                     <button onClick={handleLogout} className="block w-full text-left px-4 py-2 hover:bg-gray-50 text-sm text-red-600 flex items-center gap-2">
                       <LogOut size={14} /> Logout
                     </button>
                  </div>
                </div>
              ) : (
                <button 
                  onClick={() => setShowAuth(true)}
                  className="bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors"
                >
                  Login
                </button>
              )}
            </div>
          </div>
          
          {/* Mobile Search (Visible only on small screens) */}
          <div className="mt-3 md:hidden">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search products..." 
                className="w-full pl-10 pr-4 py-2 rounded-lg text-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-3 top-2.5 text-gray-400" size={16} />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-6">
        
        {view === ViewState.HOME && (
          <>
            {/* Banner */}
            <div className="bg-gradient-to-r from-emerald-800 to-emerald-600 rounded-2xl p-6 sm:p-10 mb-8 text-white relative overflow-hidden shadow-lg">
              <div className="relative z-10 max-w-xl">
                <h2 className="text-2xl sm:text-4xl font-bold mb-4">Complete Farming Solutions</h2>
                <p className="text-emerald-100 mb-6">High-quality fertilizers, seeds, and medicines delivered directly to your farm in Rahuri.</p>
                <button onClick={() => {
                  const el = document.getElementById('products');
                  el?.scrollIntoView({ behavior: 'smooth'});
                }} className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg font-bold shadow-lg transition-transform hover:scale-105">
                  Shop Now
                </button>
              </div>
              <div className="absolute right-0 bottom-0 opacity-20 transform translate-x-10 translate-y-10">
                <Package size={200} />
              </div>
            </div>

            {/* Categories / Filter could go here */}

            {/* Product Grid */}
            <div id="products">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <span className="w-1 h-6 bg-amber-500 rounded-full"></span>
                Featured Products
              </h3>
              {filteredProducts.length === 0 ? (
                 <div className="text-center py-10 text-gray-500">No products found for "{searchQuery}"</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} onAdd={addToCart} />
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {view === ViewState.CART && (
          <div className="max-w-3xl mx-auto">
             <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
               <ShoppingCart className="text-emerald-600" /> Your Cart
             </h2>
             {cart.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                 <div className="bg-gray-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                   <ShoppingCart size={40} className="text-gray-400" />
                 </div>
                 <p className="text-gray-500 text-lg">Your cart is empty.</p>
                 <button onClick={() => setView(ViewState.HOME)} className="mt-4 text-emerald-600 font-medium hover:underline">Start Shopping</button>
               </div>
             ) : (
               <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                 <div className="divide-y divide-gray-100">
                   {cart.map(item => (
                     <div key={item.id} className="p-4 flex gap-4 items-center">
                       <img src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-gray-100" />
                       <div className="flex-1">
                         <h3 className="font-semibold text-gray-800 line-clamp-1">{item.name}</h3>
                         <p className="text-emerald-600 font-bold">₹{item.price * item.quantity}</p>
                       </div>
                       <div className="flex items-center gap-3 bg-gray-50 rounded-lg p-1">
                         <button onClick={() => item.quantity === 1 ? removeFromCart(item.id) : updateQuantity(item.id, -1)} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:text-emerald-600 font-bold">-</button>
                         <span className="w-4 text-center text-sm font-medium">{item.quantity}</span>
                         <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-8 flex items-center justify-center bg-white rounded shadow-sm hover:text-emerald-600 font-bold">+</button>
                       </div>
                     </div>
                   ))}
                 </div>
                 <div className="p-6 bg-gray-50 border-t border-gray-100">
                   <div className="flex justify-between items-center mb-4">
                     <span className="text-gray-600">Total Amount</span>
                     <span className="text-2xl font-bold text-gray-900">₹{cartTotal}</span>
                   </div>
                   <button 
                    onClick={handleCheckout}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-lg font-bold shadow-lg transition-transform active:scale-95 flex justify-center items-center gap-2"
                   >
                     Place Order <CheckCircle size={20} />
                   </button>
                   <p className="text-xs text-center text-gray-500 mt-2">
                     Placing order will open WhatsApp to send details to owner.
                   </p>
                 </div>
               </div>
             )}
          </div>
        )}

        {view === ViewState.ORDERS && (
          <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Order History</h2>
            {orders.length === 0 ? (
              <p className="text-gray-500">No orders yet.</p>
            ) : (
              <div className="space-y-4">
                {orders.map(order => (
                  <div key={order.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h3 className="font-bold text-gray-800">{order.id}</h3>
                        <p className="text-xs text-gray-500">{order.date}</p>
                      </div>
                      <span className="bg-amber-100 text-amber-800 text-xs px-2 py-1 rounded-full font-medium">
                        {order.status}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600 mb-2">
                      {order.items.map(i => `${i.name} (x${i.quantity})`).join(', ')}
                    </div>
                    <div className="font-bold text-emerald-700">
                      Total: ₹{order.total}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <button onClick={() => setView(ViewState.HOME)} className="mt-8 text-emerald-600 underline">Back to Shop</button>
          </div>
        )}

      </main>

      {/* Footer / App Download CTA */}
      <footer className="bg-slate-900 text-slate-300 py-8">
         <div className="container mx-auto px-4 text-center">
            <h4 className="text-white font-bold text-lg mb-2">{SHOP_NAME}</h4>
            <p className="text-sm mb-4">Your trusted partner in agriculture since 2010.</p>
            <div className="flex justify-center gap-4 mb-6">
               <button className="bg-gray-800 border border-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-700 transition">
                 <div className="text-left">
                   <p className="text-[10px] uppercase">Get it on</p>
                   <p className="font-bold text-sm leading-none text-white">Google Play</p>
                 </div>
               </button>
            </div>
            <p className="text-xs text-slate-500">© 2024 Tirthraj Krushi Seva Kendra. Rahuri.</p>
         </div>
      </footer>

      {/* Modals & Overlays */}
      <AuthModal 
        isOpen={showAuth} 
        onClose={() => setShowAuth(false)} 
        onLogin={(u) => {
          setUser(u);
          localStorage.setItem('tk_user', JSON.stringify(u));
        }} 
      />

      <AIChat />

    </div>
  );
}
