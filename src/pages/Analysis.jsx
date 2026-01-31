import './Analysis.css';
import { Chart, defaults } from 'chart.js/auto';
import { useState, useEffect } from 'react';
import { Bar, Line, Pie } from 'react-chartjs-2';
import toast from "react-hot-toast";
import axios from 'axios';

defaults.maintainAspectRatio = false;
defaults.responsive = true;

defaults.plugins.title.display = true;
defaults.plugins.title.align = "start";
defaults.plugins.title.font.size = 20;
defaults.plugins.title.color = "black";

export function Analysis() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const token = localStorage.getItem("vendorToken");
        const res = await axios.get("http://localhost:8000/products", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.status === 200) {
          setProducts(res.data);
          toast.success("Products loaded and Analyzed");
        } else {
          toast.error("Failed to Analyze");
        }
      } catch (error) {
        toast.error(error.response?.data?.message || "Server Issue");
      }
    };

    fetchProducts();
  }, []);

  // 📊 Business Metrics
  const totalRevenue = products.reduce(
    (acc, p) => acc + Number(p.price) * Number(p.quantity),
    0
  );

  const totalCost = products.reduce(
    (acc, p) => acc + Number(p.costPrice) * Number(p.quantity),
    0
  );

  const totalProfit = totalRevenue - totalCost;

  return (
    <div className="chart-container">
      
      {/* 1. Revenue vs Cost vs Profit */}
      <div className="chart-card">
        <Bar
          data={{
            labels: ["Revenue", "Cost", "Profit"],
            datasets: [
              {
                label: "Business Overview",
                data: [totalRevenue, totalCost, totalProfit],
                backgroundColor: ["#4ade80", "#f87171", "#60a5fa"],
              },
            ],
          }}
          options={{
            plugins: { title: { display: true, text: "Revenue vs Cost vs Profit" } },
          }}
        />
      </div>

      {/* 2. Product-wise Profit */}
      <div className="chart-card">
        <Line
          data={{
            labels: products.map((p) => p.productName),
            datasets: [
              {
                label: "Profit per Product",
                data: products.map(
                  (p) => (Number(p.price) - Number(p.costPrice)) * Number(p.quantity)
                ),
                borderColor: "green",
                backgroundColor: "rgba(34,197,94,0.3)",
                borderWidth: 3,
              },
            ],
          }}
          options={{
            plugins: { title: { display: true, text: "Profit by Product" } },
            elements: { line: { tension: 0.4 } },
          }}
        />
      </div>

      {/* 3. Inventory Distribution */}
      <div className="chart-card">
        <Pie
          data={{
            labels: products.map((p) => p.productName),
            datasets: [
              {
                label: "Stock Levels",
                data: products.map((p) => p.quantity),
                backgroundColor: [
                  "#9333ea",
                  "#6b21a8",
                  "#a855f7",
                  "#c084fc",
                  "#e9d5ff",
                  "#60a5fa",
                  "#f87171",
                ],
              },
            ],
          }}
          options={{
            plugins: { title: { display: true, text: "Inventory Distribution" } },
          }}
        />
      </div>
    </div>
  );
}
