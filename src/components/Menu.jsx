import React from 'react';
import { Link } from 'react-router-dom';
import { Coffee, GraduationCap, BookOpen, Edit, Settings as SettingsIcon, Trophy, Flame } from 'lucide-react';
import { getUnlockedShift, getShiftRecords, getMasteryStats } from '../utils/storage';
import { SHIFTS } from '../data/shifts';
import recipes from '../data/recipes.json';

export const Menu = () => {
    const unlockedId = getUnlockedShift();
    const currentShift = SHIFTS.find(s => s.id === unlockedId) || SHIFTS[0];
    const records = getShiftRecords();
    const masteryStats = getMasteryStats(recipes.length);

    // Calculate total tips across all shifts
    const totalTips = Object.values(records).reduce((sum, r) => sum + (r.tips || 0), 0);

    return (
        <div className="menu-screen">
            <div className="menu-top-bar">
                <Link to="/settings" className="icon-btn settings-link" title="Settings">
                    <SettingsIcon size={20} />
                </Link>
            </div>

            <div className="logo-container">
                <h1 className="main-title">7 BREW</h1>
                <h2 className="subtitle">BARISTA TRAINER</h2>
            </div>

            {/* Quick summary strip */}
            <div className="menu-stats-strip">
                <div className="strip-item">
                    <Trophy size={16} color="var(--brew-gold)" />
                    <span>Total Tips: <strong>${totalTips.toFixed(2)}</strong></span>
                </div>
                <div className="strip-item">
                    <Flame size={16} color="var(--brew-red)" />
                    <span>Mastered: <strong>{masteryStats.masteredCount}</strong> recipes</span>
                </div>
            </div>

            <div className="menu-buttons">
                {/* Store Mode / Shifts */}
                <Link to="/shift-select" className="menu-btn primary store-hero-btn">
                    <Coffee size={36} />
                    <div className="btn-text">
                        <span className="btn-title">STORE SHIFTS</span>
                        <span className="btn-sub">{currentShift.emoji} Next: {currentShift.name} ({currentShift.orderCount} orders)</span>
                    </div>
                </Link>

                {/* Training / Practice Mode */}
                <Link to="/practice" className="menu-btn secondary practice-hero-btn">
                    <GraduationCap size={36} />
                    <div className="btn-text">
                        <span className="btn-title">TRAINING LAB</span>
                        <span className="btn-sub">Build to Learn • {masteryStats.percentage}% Mastered</span>
                    </div>
                </Link>

                {/* Sub links */}
                <div className="menu-sub-row">
                    <Link to="/recipes" className="menu-btn tertiary">
                        <BookOpen size={22} />
                        <div className="btn-text">
                            <span className="btn-title" style={{ fontSize: '1rem' }}>RECIPES</span>
                            <span className="btn-sub">Book</span>
                        </div>
                    </Link>

                    <Link to="/editor" className="menu-btn quaternary">
                        <Edit size={22} />
                        <div className="btn-text">
                            <span className="btn-title" style={{ fontSize: '1rem' }}>EDITOR</span>
                            <span className="btn-sub">Custom</span>
                        </div>
                    </Link>
                </div>
            </div>
        </div>
    );
};
