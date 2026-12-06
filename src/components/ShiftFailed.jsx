import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, RefreshCw, BookOpen, Home } from 'lucide-react';

export const ShiftFailed = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { shift, tips = 0, completedOrders = 0 } = location.state || {};

    if (!shift) {
        return (
            <div className="end-screen">
                <h2>No Shift Data</h2>
                <button className="menu-btn primary" onClick={() => navigate('/')}>Return Home</button>
            </div>
        );
    }

    return (
        <div className="end-screen shift-failed-screen">
            <div className="end-card">
                <div className="end-badge fail">
                    <AlertCircle size={64} color="var(--brew-red)" />
                </div>

                <h1 className="end-title">SHIFT OVER</h1>
                <h3 className="end-shift-name">{shift.emoji} {shift.name}</h3>
                <p className="end-desc">Too many mistakes or customer wait timeouts!</p>

                <div className="end-stats-grid">
                    <div className="end-stat-box">
                        <span className="stat-label">Orders Completed</span>
                        <span className="stat-val">{completedOrders} / {shift.orderCount}</span>
                    </div>

                    <div className="end-stat-box">
                        <span className="stat-label">Tips Kept</span>
                        <span className="stat-val tip-val">${tips.toFixed(2)}</span>
                    </div>
                </div>

                <div className="end-actions">
                    <button
                        className="serve-btn"
                        style={{ margin: 0 }}
                        onClick={() => navigate('/game', { state: { shift } })}
                    >
                        <RefreshCw size={20} /> Try Shift Again
                    </button>

                    <div className="button-group" style={{ marginTop: '0.75rem', width: '100%' }}>
                        <button
                            className="choice-btn"
                            style={{ flex: 1, padding: '1rem', background: 'var(--brew-white)', color: 'var(--brew-red)' }}
                            onClick={() => navigate('/practice', { state: { allowedFamilies: shift.allowedFamilies } })}
                        >
                            <BookOpen size={16} /> Practice Drinks
                        </button>
                        <button
                            className="choice-btn"
                            style={{ flex: 1, padding: '1rem', background: 'var(--brew-black)', color: 'var(--brew-white)' }}
                            onClick={() => navigate('/')}
                        >
                            <Home size={16} /> Menu
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
