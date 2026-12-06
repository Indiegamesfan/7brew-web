import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Award, Info, RefreshCw } from 'lucide-react';
import { resetProgress, getMastery, getShiftRecords } from '../utils/storage';
import recipes from '../data/recipes.json';

export const Settings = () => {
    const navigate = useNavigate();
    const [confirmReset, setConfirmReset] = useState(false);
    const [msg, setMsg] = useState('');

    const records = getShiftRecords();
    const mastery = getMastery();
    const masteredCount = Object.values(mastery).filter(m => m.mastered).length;

    const handleReset = () => {
        resetProgress();
        setConfirmReset(false);
        setMsg('All shifts and mastery progress reset successfully!');
        setTimeout(() => setMsg(''), 3000);
    };

    return (
        <div className="settings-screen">
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} /> Back
                </button>
                <h2>Settings</h2>
                <div style={{ width: 40 }} />
            </header>

            <div className="settings-content">
                {msg && <div className="alert-box success">{msg}</div>}

                <div className="settings-card">
                    <h3><Award size={20} /> Training Statistics</h3>
                    <div className="stats-row">
                        <span>Mastered Recipes:</span>
                        <strong>{masteredCount} of {recipes.length}</strong>
                    </div>
                    <div className="stats-row">
                        <span>Shifts Cleared:</span>
                        <strong>{Object.keys(records).length} shifts</strong>
                    </div>
                </div>

                <div className="settings-card danger-zone">
                    <h3><Trash2 size={20} /> Reset Progress</h3>
                    <p>Wipes unlocked shifts, shift high scores, and recipe mastery streaks.</p>

                    {!confirmReset ? (
                        <button className="reset-btn" onClick={() => setConfirmReset(true)}>
                            Reset All Progress
                        </button>
                    ) : (
                        <div className="confirm-box">
                            <p style={{ color: 'var(--brew-red)', fontWeight: 'bold' }}>Are you sure? This cannot be undone.</p>
                            <div className="button-group">
                                <button className="confirm-btn yes" onClick={handleReset}>Yes, Reset</button>
                                <button className="confirm-btn no" onClick={() => setConfirmReset(false)}>Cancel</button>
                            </div>
                        </div>
                    )}
                </div>

                <div className="settings-card info-card">
                    <h3><Info size={20} /> About 7 Brew Trainer</h3>
                    <p>Designed for baristas to master scoops, shots, milks, and lines through hands-on practice and arcade-style shift simulation.</p>
                </div>
            </div>
        </div>
    );
};
