import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Trophy, CheckCircle, RefreshCw, ArrowRight, Home } from 'lucide-react';
import { SHIFTS } from '../data/shifts';

export const ShiftComplete = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { shift, tips = 0, accuracy = 100, streak = 0, isNewHigh = false } = location.state || {};

    if (!shift) {
        return (
            <div className="end-screen">
                <h2>No Shift Data</h2>
                <button className="menu-btn primary" onClick={() => navigate('/')}>Return Home</button>
            </div>
        );
    }

    const nextShift = SHIFTS.find(s => s.id === shift.id + 1);

    return (
        <div className="end-screen shift-complete-screen">
            <div className="end-card">
                <div className="end-badge win">
                    <CheckCircle size={64} color="var(--brew-green)" />
                </div>

                <h1 className="end-title">SHIFT COMPLETE!</h1>
                <h3 className="end-shift-name">{shift.emoji} {shift.name}</h3>

                {isNewHigh && (
                    <div className="new-record-pill">
                        <Trophy size={16} /> NEW RECORD!
                    </div>
                )}

                <div className="end-stats-grid">
                    <div className="end-stat-box hero-stat">
                        <span className="stat-label">Total Tips Earned</span>
                        <span className="stat-val tip-val">${tips.toFixed(2)}</span>
                    </div>

                    <div className="end-stat-box">
                        <span className="stat-label">Accuracy</span>
                        <span className="stat-val">{accuracy}%</span>
                    </div>

                    <div className="end-stat-box">
                        <span className="stat-label">Best Streak</span>
                        <span className="stat-val">{streak} 🔥</span>
                    </div>

                    <div className="end-stat-box">
                        <span className="stat-label">Orders Completed</span>
                        <span className="stat-val">{shift.orderCount} / {shift.orderCount}</span>
                    </div>
                </div>

                <div className="end-actions">
                    {nextShift ? (
                        <button
                            className="serve-btn"
                            style={{ margin: 0 }}
                            onClick={() => navigate('/game', { state: { shift: nextShift } })}
                        >
                            Next Shift ({nextShift.name}) <ArrowRight size={20} />
                        </button>
                    ) : (
                        <div className="all-cleared-banner">
                            🌟 YOU MASTERED EVERY SHIFT! 🌟
                        </div>
                    )}

                    <div className="button-group" style={{ marginTop: '0.75rem', width: '100%' }}>
                        <button
                            className="choice-btn"
                            style={{ flex: 1, padding: '1rem', background: 'var(--brew-white)', color: 'var(--brew-black)' }}
                            onClick={() => navigate('/game', { state: { shift } })}
                        >
                            <RefreshCw size={16} /> Replay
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
