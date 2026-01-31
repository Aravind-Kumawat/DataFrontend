import axios from "axios";
import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import { 
  FiEdit2, FiTrash2, FiShoppingBag, FiAlertCircle, 
  FiPlus, FiBarChart2, FiMessageCircle, FiUsers, FiSend, FiX, FiCpu, FiUser 
} from "react-icons/fi";

const ProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [orderPlaced, setOrderPlaced] = useState({});
  const [sellQty, setSellQty] = useState({});
  const [loading, setLoading] = useState(true);
  
  // --- CHATBOT STATES ---
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { role: "ai", text: "Neural Link established. I can analyze your inventory or restock needs. How can I help?" }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  const token = localStorage.getItem("vendorToken");

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [prodRes, ordersRes] = await Promise.all([
          axios.get("http://localhost:8000/products", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("http://localhost:8000/orders/vendorOrders", {
            headers: { Authorization: `Bearer ${token}` },
          })
        ]);
        setProducts(prodRes.data);
        const placed = {};
        ordersRes.data.forEach((order) => {
          if (order.productId?._id) placed[order.productId._id] = true;
        });
        setOrderPlaced(placed);
      } catch (error) {
        toast.error("Failed to sync inventory data.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [token]);

  // --- SMART AI LOGIC ---
  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userQuery = question;
    setQuestion("");
    setChatHistory(prev => [...prev, { role: "user", text: userQuery }]);
    setIsTyping(true);

    const lowerQuery = userQuery.toLowerCase();
    let aiResponse = "";

    // 1. "Low Stock" Check (Reads from your actual state)
    if (lowerQuery.includes("low stock") || lowerQuery.includes("lowstock")) {
      const lowStockItems = products.filter(p => p.quantity < 10);
      if (lowStockItems.length > 0) {
        aiResponse = `Alert! You have ${lowStockItems.length} items running low: ${lowStockItems.map(p => p.productName).join(", ")}. Should I prepare restock forms?`;
      } else {
        aiResponse = "All systems green! No products are currently below the safety threshold of 10 units.";
      }
    } 
    // 2. "Inventory Summary"
    else if (lowerQuery.includes("summary") || lowerQuery.includes("total")) {
      const totalStock = products.reduce((acc, p) => acc + p.quantity, 0);
      aiResponse = `Current Inventory Report: Total units in warehouse: ${totalStock}. Total unique products: ${products.length}.`;
    }
    // 3. "Top Price"
    else if (lowerQuery.includes("expensive") || lowerQuery.includes("top price")) {
      const expensive = [...products].sort((a,b) => b.price - a.price)[0];
      aiResponse = `Your highest value item is "${expensive?.productName}" priced at ₹${expensive?.price}.`;
    }

    try {
      if (aiResponse) {
        // Mock delay for feel
        setTimeout(() => {
          setChatHistory(prev => [...prev, { role: "ai", text: aiResponse }]);
          setIsTyping(false);
        }, 600);
      } else {
        // Fallback to Backend API
        const res = await axios.post("http://localhost:8000/api/chatbot/ask", { question: userQuery });
        setChatHistory(prev => [...prev, { role: "ai", text: res.data.answer }]);
        setIsTyping(false);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { role: "ai", text: "I'm having trouble connecting to the main brain. Please try again." }]);
      setIsTyping(false);
    }
  };

  // ... (handleDelete and handleSell functions stay exactly the same)
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    try {
      await axios.delete(`http://localhost:8000/products/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProducts(products.filter((p) => p._id !== id));
      toast.success("Product removed from inventory");
    } catch (error) {
      toast.error(error.response?.data?.message || "Cannot delete product with active orders.");
    }
  };

  const handleSell = async (product) => {
    const qtyToSell = parseInt(sellQty[product._id] || 1);
    if (qtyToSell > product.quantity) return toast.error("Insufficient stock!");
    try {
      const updatedQty = product.quantity - qtyToSell;
      const res = await axios.put(
        `http://localhost:8000/products/${product._id}`,
        { ...product, quantity: updatedQty },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setProducts(prev => prev.map(p => p._id === product._id ? res.data.product : p));
      toast.success(`Sold ${qtyToSell} units of ${product.productName}`);
    } catch (error) {
      toast.error("Transaction failed.");
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-purple-700 via-purple-900 to-black flex items-center justify-center">
      <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-white"></div>
    </div>
  );

  return (
    <div className="min-h-screen p-4 md:p-8 bg-gradient-to-br from-purple-700 via-purple-900 to-black text-white font-sans selection:bg-purple-500/30">
      
      {/* HEADER SECTION (Remains same) */}
      <div className="max-w-7xl mx-auto mb-12 text-center animate-fadeIn">
        <h1 className="text-5xl font-black mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-200 to-pink-200">
          Inventory Console
        </h1>
        <div className="flex flex-wrap justify-center gap-3">
          {[{ to: "/vendor/create", label: "Add Product", icon: <FiPlus /> },
            { to: "/vendor/vendor-orders", label: "Orders", icon: <FiShoppingBag /> },
            { to: "/vendor/find-connections", label: "Network", icon: <FiUsers /> },
            { to: "/vendor/analysis", label: "Analytics", icon: <FiBarChart2 /> }
          ].map((link) => (
            <Link key={link.to} to={link.to} className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-5 py-2.5 rounded-full transition-all hover:scale-105 active:scale-95 shadow-lg">
              {link.icon} {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* PRODUCT GRID (Remains same) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-20">
        {products.map((product) => (
          <div key={product._id} className="group relative bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl p-6 hover:shadow-[0_0_40px_rgba(168,85,247,0.15)] transition-all">
            {/* ... Content of your card (Price, Quantity, Sell, etc.) ... */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white group-hover:text-purple-300 transition-colors">{product.productName}</h2>
                <p className="text-purple-200/50 text-xs mt-1 uppercase tracking-widest">Supplier: {product.supplier}</p>
              </div>
              <p className="text-3xl font-black text-white">₹{product.price}</p>
            </div>
            <div className="bg-black/30 p-4 rounded-2xl border border-white/5 mb-6 flex justify-between">
                <span className="text-purple-200/70 text-sm">In Warehouse</span>
                <span className={`font-mono font-bold text-lg ${product.quantity < 10 ? 'text-red-400' : 'text-green-400'}`}>{product.quantity}</span>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <Link to={`/vendor/products/${product._id}`} className="flex items-center justify-center gap-2 bg-purple-500/20 py-2.5 rounded-xl border border-purple-500/30 transition-all hover:bg-purple-500/40"><FiEdit2 size={16}/> Edit</Link>
              <button onClick={() => handleDelete(product._id)} className="flex items-center justify-center gap-2 bg-red-500/10 py-2.5 rounded-xl border border-red-500/20 transition-all hover:bg-red-500/30 text-red-300"><FiTrash2 size={16}/> Delete</button>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex gap-3">
              <input type="number" min="1" max={product.quantity} value={sellQty[product._id] || 1} onChange={(e) => setSellQty({ ...sellQty, [product._id]: e.target.value })} className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 focus:outline-none focus:border-purple-400 text-white" />
              <button onClick={() => handleSell(product)} disabled={product.quantity === 0} className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-2.5 rounded-xl font-bold shadow-lg disabled:opacity-20 active:scale-95 transition-all">Sell</button>
            </div>
          </div>
        ))}
      </div>

      {/* FIXED FLOATING AI ASSISTANT */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
        {isChatOpen && (
          <div className="mb-4 w-[350px] md:w-[400px] h-[500px] bg-[#1a112e]/95 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-slideUp">
            <div className="p-5 bg-gradient-to-r from-purple-600 to-indigo-600 flex justify-between items-center">
              <div className="flex items-center gap-3">
                <FiCpu className="text-white animate-pulse" />
                <h3 className="font-bold text-sm">Inventory AI Agent</h3>
              </div>
              <button onClick={() => setIsChatOpen(false)} className="p-2 hover:bg-black/20 rounded-full"><FiX /></button>
            </div>
            
            {/* Messages Display */}
            <div className="flex-1 p-5 overflow-y-auto space-y-4">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`flex gap-2 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] ${msg.role === 'user' ? 'bg-purple-500' : 'bg-white/10'}`}>
                      {msg.role === 'user' ? <FiUser /> : <FiCpu />}
                    </div>
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${msg.role === 'user' ? 'bg-purple-600 rounded-tr-none' : 'bg-white/5 border border-white/10 rounded-tl-none'}`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && <div className="text-[10px] text-purple-400 animate-pulse ml-8">AI is analyzing stock...</div>}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleAsk} className="p-4 bg-black/20">
              <div className="relative">
                <input 
                  type="text" 
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask about stock, summary, etc..." 
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3 pr-12 focus:outline-none focus:border-purple-400 text-sm"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-purple-500 rounded-xl hover:bg-purple-400">
                  <FiSend size={16} />
                </button>
              </div>
            </form>
          </div>
        )}

        <button onClick={() => setIsChatOpen(!isChatOpen)} className="w-16 h-16 bg-gradient-to-tr from-purple-600 to-pink-500 rounded-2xl shadow-xl hover:scale-110 transition-all flex items-center justify-center border border-white/20">
          {isChatOpen ? <FiX className="text-white w-7 h-7" /> : <FiMessageCircle className="text-white w-7 h-7" />}
        </button>
      </div>
    </div>
  );
};

export default ProductsPage;