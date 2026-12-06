import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Trophy, Play, Star } from 'lucide-react';
import { SHIFTS } from '../data/shifts';
import { getUnlockedShift, getShiftRecords } from '../utils/storage';

export const ShiftSelect = () => {
    const navigate = useNavigate();
    const unlockedShiftId = getUnlockedShift();
    const records = getShiftRecords();

    const handleStartShift = (shift) => {
        if (shift.id > unlockedShiftId) return;
        navigate('/game', { state: { shift } });
    };

    return (
        <div className="shift-select-screen">
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} /> Back
                </button>
                <h2>Store Shifts</h2>
                <div style={{ width: 40 }} />
            </header>

            <div className="shift-select-content">
                <div className="shift-intro">
                    <p>Select your shift! Clear customer orders before patience runs out. Complete all orders to unlock the next shift rush.</p>
                </div>

                <div className="shifts-list">
                    {SHIFTS.map((shift) => {
                        const isLocked = shift.id > unlockedShiftId;
                        const record = records[shift.id];

                        return (
                            <div
                                key={shift.id}
                                className={`shift-card ${isLocked ? 'locked' : 'available'}`}
                                onClick={() => !isLocked && handleStartShift(shift)}
                            >
                                <div className="shift-card-header">
                                    <div className="shift-title-wrap">
                                        <span className="shift-emoji">{shift.emoji}</span>
                                        <div>
                                            <h3 className="shift-name">{shift.name}</h3>
                                            <span className="shift-sub">{shift.subtitle}</span>
                                        </div>
                                    </div>
                                    {isLocked ? (
                                        <div className="lock-tag"><Lock size={16} /> Locked</div>
                                    ) : (
                                        <button className="start-shift-btn">
                                            <Play size={16} fill="currentColor" /> Play
                                        </button>
                                    )}
                                </div>

                                <div className="shift-card-specs">
                                    <span className="spec-badge">📋 {shift.orderCount} Orders</span>
                                    <span className="spec-badge">⏱️ {shift.timerSeconds}s / Drink</span>
                                    <span className="spec-badge">💰 Base Tip: ${shift.tipBase.toFixed(2)}</span>
                                </div>

                                {record && (
                                    <div className="shift-card-record">
                                        <Trophy size={14} color="var(--brew-gold)" />
                                        <span>High Score: <strong>${record.tips.toFixed(2)}</strong> tips ({record.accuracy}% accuracy)</span>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
