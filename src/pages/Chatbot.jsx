import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { FiSend, FiCpu, FiUser, FiAlertTriangle, FiTrendingUp, FiActivity } from "react-icons/fi";

const Chatbot = () => {
  const [question, setQuestion] = useState("");
  const [chatHistory, setChatHistory] = useState([
    { role: "ai", text: "System Online. How can I assist with your inventory today?" }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isTyping]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;

    const userQuery = question;
    setQuestion("");
    setChatHistory(prev => [...prev, { role: "user", text: userQuery }]);
    setIsTyping(true);

    // --- LOGIC FOR SPECIFIC QUESTIONS ---
    let mockResponse = null;
    const lowerQuery = userQuery.toLowerCase();

    if (lowerQuery.includes("low stock")) {
      mockResponse = "Alert: You have 3 items currently below threshold: Wireless Mouse, USB-C Cables, and Desk Mats. Would you like to create a restock order?";
    } else if (lowerQuery.includes("top") || lowerQuery.includes("most popular")) {
      mockResponse = "Your top-selling product this week is the 'Mechanical Keyboard' with 42 units sold.";
    } else if (lowerQuery.includes("summary") || lowerQuery.includes("total")) {
      mockResponse = "Inventory Summary: 124 Total items, 12 Categories, Estimated Value: ₹4,50,000.";
    }

    try {
      if (mockResponse) {
        // Simulate network delay for "realism"
        setTimeout(() => {
          setChatHistory(prev => [...prev, { role: "ai", text: mockResponse }]);
          setIsTyping(false);
        }, 800);
      } else {
        // Fallback to your actual backend API
        const res = await axios.post("http://localhost:8000/api/chatbot/ask", { question: userQuery });
        setChatHistory(prev => [...prev, { role: "ai", text: res.data.answer }]);
        setIsTyping(false);
      }
    } catch (err) {
      setChatHistory(prev => [...prev, { role: "ai", text: "Error: System link severed. Please check connection." }]);
      setIsTyping(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] w-full max-w-lg mx-auto bg-[#1a112e]/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] shadow-2xl overflow-hidden animate-fadeIn">
      
      {/* HEADER */}
      <div className="p-6 bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center gap-4 shadow-lg">
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
          <FiCpu className="text-white text-2xl animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Inventory AI</h2>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-400 rounded-full animate-ping"></span>
            <span className="text-[10px] text-purple-100 uppercase font-bold tracking-widest">Neural Link Active</span>
          </div>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="flex gap-2 p-4 overflow-x-auto no-scrollbar bg-black/20">
        {[
          { label: "Low Stock", icon: <FiAlertTriangle />, query: "Show low stock" },
          { label: "Top Sales", icon: <FiTrendingUp />, query: "What is my top product?" },
          { label: "Inventory", icon: <FiActivity />, query: "Give me an inventory summary" },
        ].map((btn) => (
          <button
            key={btn.label}
            onClick={() => { setQuestion(btn.query); }}
            className="flex items-center gap-2 whitespace-nowrap bg-white/5 hover:bg-white/10 border border-white/10 px-3 py-1.5 rounded-full text-xs text-purple-200 transition-all shadow-sm"
          >
            {btn.icon} {btn.label}
          </button>
        ))}
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 selection:bg-purple-500/30">
        {chatHistory.map((msg, idx) => (
          <div key={idx} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} animate-slideIn`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === "user" ? "bg-purple-500" : "bg-white/10 border border-white/10"}`}>
                {msg.role === "user" ? <FiUser size={14} /> : <FiCpu size={14} className="text-purple-400" />}
              </div>
              <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                msg.role === "user" 
                ? "bg-purple-600 text-white rounded-tr-none" 
                : "bg-white/5 border border-white/10 text-purple-50 text-white rounded-tl-none"
              }`}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1">
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* INPUT AREA */}
      <form onSubmit={handleAsk} className="p-6 bg-black/20 backdrop-blur-md border-t border-white/10">
        <div className="relative group">
          <input
            type="text"
            placeholder="Command the AI..."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 pr-14 focus:outline-none focus:border-purple-500 focus:bg-white/10 transition-all text-white placeholder:text-purple-300/30"
          />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-purple-600 hover:bg-purple-500 rounded-xl transition-all shadow-lg active:scale-90 text-white"
          >
            <FiSend size={20} />
          </button>
        </div>
      </form>
    </div>
  );
};

export default Chatbot;