import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Heart, Flame, Eye, EyeOff, RotateCcw, Check, X, ArrowRight, Clock } from 'lucide-react';
import { SHIFTS } from '../data/shifts';
import { generateOrder, getRecipeDetails, validateOrder } from '../utils/gameLogic';
import { recordRecipeAttempt, saveShiftRecord, unlockNextShift, getShiftRecords } from '../utils/storage';
import { sfx } from '../utils/soundFX';
import { Workstation } from './Workstation';

const INITIAL_BUILD = {
    scoops: 0,
    shots: 0,
    baseType: null,
    fillLine: null,
    process: null,
    cream: 0,
    concentrate: 0,
    teaBags: 0
};

export const Game = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const shift = location.state?.shift || SHIFTS[0];
    const maxOrders = shift.orderCount || 10;
    const maxTime = shift.timerSeconds || 45;

    const [ordersCompleted, setOrdersCompleted] = useState(0);
    const [tips, setTips] = useState(0);
    const [lives, setLives] = useState(3);
    const [streak, setStreak] = useState(0);
    const [bestStreak, setBestStreak] = useState(0);
    const [accuracySum, setAccuracySum] = useState(0);

    const [currentOrder, setCurrentOrder] = useState(() => generateOrder(shift));
    const [build, setBuild] = useState({ ...INITIAL_BUILD });
    const [timeLeft, setTimeLeft] = useState(maxTime);
    const [showHint, setShowHint] = useState(false);
    const [feedback, setFeedback] = useState(null);

    const orderStartRef = useRef(Date.now());

    // Live countdown timer while building
    useEffect(() => {
        if (feedback || !currentOrder) return;

        orderStartRef.current = Date.now();
        setTimeLeft(maxTime);

        const interval = setInterval(() => {
            const elapsed = (Date.now() - orderStartRef.current) / 1000;
            const remaining = Math.max(0, maxTime - elapsed);
            setTimeLeft(remaining);

            if (remaining <= 0) {
                clearInterval(interval);
                handleTimeout();
            }
        }, 100);

        return () => clearInterval(interval);
    }, [currentOrder, feedback, maxTime]);

    const handleTimeout = () => {
        sfx.mistake();
        const nextLives = Math.max(0, lives - 1);
        setLives(nextLives);
        setStreak(0);
        setOrdersCompleted(prev => prev + 1);
        if (currentOrder?.item_id) {
            recordRecipeAttempt(currentOrder.item_id, false);
        }
        setFeedback({
            correct: false,
            timedOut: true,
            mistakes: ['Order Timed Out! Customer drove off!'],
            tipEarned: 0,
            accuracy: 0,
            lifeLost: true,
            nextLives
        });
    };

    const handleResetCup = () => {
        sfx.click();
        setBuild({ ...INITIAL_BUILD });
    };

    const handleServe = () => {
        if (feedback || !currentOrder) return;
        sfx.bell();

        const result = validateOrder(currentOrder, build);
        if (currentOrder.item_id) {
            recordRecipeAttempt(currentOrder.item_id, result.correct);
        }

        const totalChecks = 7;
        const drinkAcc = Math.max(0, Math.round(((totalChecks - result.mistakes.length) / totalChecks) * 100));
        const elapsedSec = (Date.now() - orderStartRef.current) / 1000;

        let tipEarned = 0;
        if (result.correct) {
            tipEarned = elapsedSec <= maxTime * 0.5
                ? (shift.tipBase || 2.0) + (shift.speedBonusTip || 1.0)
                : (elapsedSec <= maxTime ? (shift.tipBase || 2.0) : (shift.tipSlow || 1.0));
        } else if (result.mistakes.length === 1) {
            tipEarned = +((shift.tipSlow || 1.0) * 0.5).toFixed(2);
        }

        const nextTips = +(tips + tipEarned).toFixed(2);
        const nextCompleted = ordersCompleted + 1;
        const nextAccSum = accuracySum + drinkAcc;

        let nextLives = lives;
        let lifeLost = false;
        let nextStreak = streak;
        let nextBestStreak = bestStreak;

        if (result.correct) {
            sfx.win();
            nextStreak = streak + 1;
            nextBestStreak = Math.max(bestStreak, nextStreak);
        } else {
            sfx.mistake();
            nextStreak = 0;
            if (result.mistakes.length >= 2) {
                nextLives = Math.max(0, lives - 1);
                lifeLost = true;
            }
        }

        setTips(nextTips);
        setOrdersCompleted(nextCompleted);
        setAccuracySum(nextAccSum);
        setLives(nextLives);
        setStreak(nextStreak);
        setBestStreak(nextBestStreak);

        setFeedback({
            correct: result.correct,
            timedOut: false,
            mistakes: result.mistakes,
            tipEarned,
            accuracy: drinkAcc,
            lifeLost,
            nextLives,
            nextTips,
            nextCompleted,
            nextAccSum,
            nextBestStreak
        });
    };

    const handleNextOrder = () => {
        sfx.click();
        const finalLives = feedback?.nextLives ?? lives;
        const finalTips = feedback?.nextTips ?? tips;
        const finalCompleted = feedback?.nextCompleted ?? ordersCompleted;
        const finalAccSum = feedback?.nextAccSum ?? accuracySum;
        const finalBestStreak = feedback?.nextBestStreak ?? bestStreak;

        if (finalLives <= 0) {
            navigate('/shift-failed', {
                state: {
                    shift,
                    tips: finalTips,
                    completedOrders: finalCompleted
                }
            });
            return;
        }

        if (finalCompleted >= maxOrders) {
            const avgAcc = Math.round(finalAccSum / Math.max(1, finalCompleted));
            const prevRecords = getShiftRecords();
            const isNewHigh = !prevRecords[shift.id] || finalTips > prevRecords[shift.id].tips;
            saveShiftRecord(shift.id, finalTips, avgAcc);
            unlockNextShift(shift.id + 1);
            navigate('/shift-complete', {
                state: {
                    shift,
                    tips: finalTips,
                    accuracy: avgAcc,
                    streak: finalBestStreak,
                    isNewHigh
                }
            });
            return;
        }

        setFeedback(null);
        setShowHint(false);
        setBuild({ ...INITIAL_BUILD });
        setCurrentOrder(generateOrder(shift));
    };

    if (!currentOrder) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Shift...</div>;
    }

    const recipeDetails = getRecipeDetails(currentOrder);
    const isOriginal = ['ORIGINAL_BREVES', 'ORIGINAL_MOCHAS'].includes(currentOrder.family);
    const timerRatio = Math.max(0, Math.min(1, timeLeft / maxTime));
    const timerColor = timerRatio > 0.5 ? '#2ECC71' : timerRatio > 0.2 ? '#F1C40F' : '#E74C3C';
    const displayOrderNum = feedback ? ordersCompleted : Math.min(maxOrders, ordersCompleted + 1);

    return (
        <div className="practice-screen" style={{ minHeight: '100vh' }}>
            {/* Top Header */}
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/shift-select')}>
                    <ArrowLeft size={20} /> Exit
                </button>
                <h2>{shift.emoji} {shift.name}</h2>
                <span className="deck-counter-badge">
                    Order {displayOrderNum} / {maxOrders}
                </span>
            </header>

            {/* Shift HUD Strip */}
            <div className="practice-sub-header" style={{ gap: '0.6rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {/* Lives */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }} aria-label="Lives">
                        {[0, 1, 2].map(i => (
                            <Heart
                                key={i}
                                size={20}
                                fill={i < lives ? '#E74C3C' : 'transparent'}
                                color={i < lives ? '#E74C3C' : '#CCC'}
                            />
                        ))}
                    </div>

                    {/* Streak & Tips */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 800 }}>
                        {streak > 0 && (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#E67E22', fontSize: '0.9rem' }}>
                                <Flame size={16} /> {streak}x
                            </span>
                        )}
                        <span style={{ color: '#27AE60', fontSize: '1.05rem' }}>
                            Tips: ${tips.toFixed(2)}
                        </span>
                    </div>
                </div>

                {/* Patience Timer Bar */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                    <Clock size={16} color="#555" />
                    <div style={{ flex: 1, height: '10px', background: '#E5E7EB', borderRadius: '999px', overflow: 'hidden' }}>
                        <div
                            style={{
                                width: `${timerRatio * 100}%`,
                                height: '100%',
                                background: timerColor,
                                transition: 'width 0.1s linear, background-color 0.2s ease'
                            }}
                        />
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#444', minWidth: '34px', textAlign: 'right' }}>
                        {Math.ceil(timeLeft)}s
                    </span>
                </div>
            </div>

            <div className="practice-content-wrap">
                {/* Order Ticket Card */}
                <div className="training-order-card">
                    <div className="order-header-row">
                        <span className="order-size">{currentOrder.size} {currentOrder.temp}</span>
                        <button
                            type="button"
                            className="cat-chip"
                            onClick={() => setShowHint(h => !h)}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                            {showHint ? <EyeOff size={14} /> : <Eye size={14} />}
                            {showHint ? 'Hide Hint' : 'Peek Hint'}
                        </button>
                    </div>

                    <h1 className="order-name">{currentOrder.display_name}</h1>
                    <p className="order-detail">{currentOrder.family?.replace(/_/g, ' ')}</p>

                    <div className="order-mods">
                        {currentOrder.customizations?.milkAlt && <span>🥛 {currentOrder.customizations.milkAlt}<br /></span>}
                        {currentOrder.customizations?.extraCream && <span>+ Extra Cream<br /></span>}
                        {currentOrder.customizations?.sf && <span>Sugar Free<br /></span>}
                        {currentOrder.extra_shots > 0 && <span>+{currentOrder.extra_shots} Extra Shot<br /></span>}
                        {!isOriginal && currentOrder.flavors?.length > 0 && (
                            <span>✨ + {currentOrder.flavors.join(', ')}<br /></span>
                        )}
                        {isOriginal && !showHint && (
                            <span style={{ opacity: 0.75, fontSize: '0.85rem' }}>7 Originals Recipe<br /></span>
                        )}
                    </div>

                    {showHint && recipeDetails?.expected && (
                        <div style={{
                            marginTop: '0.75rem',
                            padding: '0.6rem 0.8rem',
                            background: '#FFF8E1',
                            border: '1px solid #FFE082',
                            borderRadius: '10px',
                            fontSize: '0.85rem',
                            fontWeight: 700,
                            color: '#1A1A1A'
                        }}>
                            {currentOrder.flavors?.length > 0 && <div>Flavors: {currentOrder.flavors.join(' + ')}</div>}
                            <div>
                                Target: {recipeDetails.expected.flavor_scoops} Scoops • {recipeDetails.expected.espresso_shots} Shots
                                {recipeDetails.expected.concentrate_scoops > 0 && ` • Conc ${recipeDetails.expected.concentrate_scoops}`}
                                {recipeDetails.expected.cream_scoops > 0 && ` • Cream ${recipeDetails.expected.cream_scoops}`}
                                {recipeDetails.expected.tea_bags > 0 && ` • Bags ${recipeDetails.expected.tea_bags}`}
                                {' '}• {recipeDetails.fill === 'leave_room' ? 'Leave Room' : `${recipeDetails.fill}oz`} {recipeDetails.expected.base} • {recipeDetails.process}
                            </div>
                        </div>
                    )}
                </div>

                {/* Barista Workstation */}
                <Workstation
                    build={build}
                    setBuild={setBuild}
                    disabled={feedback !== null}
                />

                {/* Action / Feedback Area */}
                <div className="practice-actions" style={{ marginTop: '0.75rem' }}>
                    {!feedback ? (
                        <div style={{ display: 'flex', gap: '0.75rem' }}>
                            <button
                                type="button"
                                className="choice-btn"
                                onClick={handleResetCup}
                                style={{
                                    padding: '1rem 1.25rem',
                                    background: '#EAECEE',
                                    color: '#1A1A1A',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px'
                                }}
                            >
                                <RotateCcw size={18} /> Reset
                            </button>
                            <button
                                type="button"
                                className="serve-btn"
                                onClick={handleServe}
                                style={{ flex: 1, margin: 0 }}
                            >
                                SERVE DRINK
                            </button>
                        </div>
                    ) : (
                        <div className={`practice-feedback-card ${feedback.correct ? 'success' : 'error'}`}>
                            <div className="feedback-status-title">
                                {feedback.correct ? (
                                    <>
                                        <Check size={28} /> Perfect 7 Brew! (+${feedback.tipEarned.toFixed(2)})
                                    </>
                                ) : (
                                    <>
                                        <X size={28} /> {feedback.timedOut ? 'Timed Out! (-1 Life)' : `Needs Work (+$${feedback.tipEarned.toFixed(2)})`}
                                        {!feedback.timedOut && feedback.lifeLost && ' • -1 Life'}
                                    </>
                                )}
                            </div>

                            {!feedback.correct && feedback.mistakes.length > 0 && (
                                <ul className="mistakes-list">
                                    {feedback.mistakes.map((m, idx) => <li key={idx}>{m}</li>)}
                                </ul>
                            )}

                            <div className="revealed-key-box">
                                <h4>Official Recipe Standard ({feedback.accuracy}%):</h4>
                                <div className="recipe-grid">
                                    <div className="recipe-item">
                                        <span className="label">Scoops</span>
                                        <span className="value">{recipeDetails?.expected?.flavor_scoops}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Shots</span>
                                        <span className="value">{recipeDetails?.expected?.espresso_shots}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Base</span>
                                        <span className="value" style={{ fontSize: '0.95rem' }}>{recipeDetails?.expected?.base}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Liquid</span>
                                        <span className="value">{recipeDetails?.fill === 'leave_room' ? 'Room' : `${recipeDetails?.fill}oz`}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Line</span>
                                        <span className="value" style={{ fontSize: '0.9rem' }}>{recipeDetails?.process}</span>
                                    </div>
                                    {recipeDetails?.expected?.concentrate_scoops > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Conc</span>
                                            <span className="value">{recipeDetails.expected.concentrate_scoops}</span>
                                        </div>
                                    )}
                                    {recipeDetails?.expected?.cream_scoops > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Cream</span>
                                            <span className="value">{recipeDetails.expected.cream_scoops}</span>
                                        </div>
                                    )}
                                    {recipeDetails?.expected?.tea_bags > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Tea Bags</span>
                                            <span className="value">{recipeDetails.expected.tea_bags}</span>
                                        </div>
                                    )}
                                </div>
                                {recipeDetails?.expected?.notes?.length > 0 && (
                                    <p style={{ marginTop: '0.6rem', fontSize: '0.85rem', color: '#555', fontWeight: 600 }}>
                                        Note: {recipeDetails.expected.notes.join(' • ')}
                                    </p>
                                )}
                            </div>

                            <button
                                type="button"
                                className="next-order-btn"
                                onClick={handleNextOrder}
                                style={{ marginTop: '1rem', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                            >
                                {feedback.nextLives <= 0 || feedback.nextCompleted >= maxOrders ? 'View Shift Results' : 'Next Order'} <ArrowRight size={18} />
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
