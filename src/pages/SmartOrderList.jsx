
 import React, { useState, useEffect } from 'react';
import axios from 'axios';

const SmartOrderList = ({vendorId}) => {

    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get(`http://localhost:8000/api/inventory/recommendations/${vendorId}`);
                setList(res.data.data);
            } catch (err) {
                console.error("Failed to fetch recommendations");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [vendorId]);

    if (loading) return <div>Analyzing sales patterns...</div>;

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <h2 style={{ color: '#2c3e50' }}>🚀 AI Smart Reorder List</h2>
            <p style={{ color: '#7f8c8d' }}>Predictions based on last 7 days of sales velocity.</p>

            <div style={{ display: 'grid', gap: '15px' }}>
                {list.length === 0 && <p>All stock levels look healthy!</p>}
                
                {list.map((item) => (
                    <div key={item.productId} style={{
                        border: '1px solid #ddd',
                        borderRadius: '8px',
                        padding: '15px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: item.isCritical ? '#fff5f5' : '#fff',
                        borderColor: item.isCritical ? '#fc8181' : '#ddd'
                    }}>
                        <div>
                            <strong style={{ fontSize: '1.1rem' }}>{item.name}</strong>
                            <div style={{ fontSize: '0.9rem', color: '#666' }}>
                                Stock: <b>{item.currentStock}</b> | Selling: <b>{item.dailySales}/day</b>
                            </div>
                        </div>

                        <div style={{ textAlign: 'right' }}>
                            {item.isCritical ? (
                                <span style={{
                                    backgroundColor: '#e53e3e',
                                    color: 'white',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    fontWeight: 'bold',
                                    fontSize: '0.8rem'
                                }}>
                                    OUT OF STOCK TOMORROW
                                </span>
                            ) : (
                                <span style={{
                                    backgroundColor: '#ecc94b',
                                    color: '#744210',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    fontSize: '0.8rem'
                                }}>
                                    {item.daysRemaining} days left
                                </span>
                            )}
                            <div style={{ marginTop: '10px' }}>
                                <button style={{ cursor: 'pointer', padding: '5px 15px' }}>Add to Order</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};


export default SmartOrderList