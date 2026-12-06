import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, RefreshCw, Eye, Check, X, BookOpen, Layers } from 'lucide-react';
import { generateOrder, getRecipeDetails, generatePracticeDeck, validateOrder } from '../utils/gameLogic';
import { Workstation } from './Workstation';
import { recordRecipeAttempt, getMastery } from '../utils/storage';

const CATEGORIES = [
    { label: 'All Drinks', family: null },
    { label: 'Original Breves', family: 'ORIGINAL_BREVES' },
    { label: 'Original Mochas', family: 'ORIGINAL_MOCHAS' },
    { label: 'Classics', family: 'CLASSICS' },
    { label: 'Chillers', family: 'CHILL' },
    { label: 'Energy / Fizz', family: 'ENERGY' },
    { label: 'Teas / Lemonades', family: 'TEAS' },
];

export const Practice = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Mode: 'build' (interactively making drink) or 'flashcard' (classic view & reveal)
    const [mode, setMode] = useState('build');
    const [selectedCategory, setSelectedCategory] = useState(null);

    const [deck, setDeck] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isRevealed, setIsRevealed] = useState(false);

    // Interactive build state
    const [build, setBuild] = useState({
        scoops: 0,
        shots: 0,
        baseType: null,
        fillLine: null,
        process: null,
        cream: 0,
        concentrate: 0,
        teaBags: 0
    });
    const [checkResult, setCheckResult] = useState(null); // { correct: bool, mistakes: [] }

    // Initialize deck on mount or category change
    useEffect(() => {
        let newDeck = generatePracticeDeck();

        // Check if navigated from ShiftFailed with specific allowedFamilies
        const allowed = location.state?.allowedFamilies;
        if (allowed && allowed.length > 0) {
            newDeck = newDeck.filter(ticket => allowed.includes(ticket.family));
        } else if (selectedCategory) {
            if (selectedCategory === 'CLASSICS') {
                newDeck = newDeck.filter(ticket => ticket.family && ticket.family.startsWith('CLASSICS'));
            } else if (selectedCategory === 'CHILL') {
                newDeck = newDeck.filter(ticket => ticket.temp === 'CHILL' || ticket.set_temp?.includes('Chill'));
            } else if (selectedCategory === 'ENERGY') {
                newDeck = newDeck.filter(ticket => ticket.family === 'ENERGY' || ticket.family === 'FIZZ');
            } else if (selectedCategory === 'TEAS') {
                newDeck = newDeck.filter(ticket => ticket.family === 'TEAS' || ticket.family === 'LEMONADES');
            } else {
                newDeck = newDeck.filter(ticket => ticket.family === selectedCategory);
            }
        }

        if (newDeck.length === 0) {
            newDeck = generatePracticeDeck();
        }

        setDeck(newDeck);
        setCurrentIndex(0);
        resetBuildState();
    }, [selectedCategory, location.state]);

    const resetBuildState = () => {
        setBuild({
            scoops: 0,
            shots: 0,
            baseType: null,
            fillLine: null,
            process: null,
            cream: 0,
            concentrate: 0,
            teaBags: 0
        });
        setCheckResult(null);
        setIsRevealed(false);
    };

    const currentOrder = deck[currentIndex];

    const handleNext = () => {
        resetBuildState();
        if (currentIndex < deck.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            const newBatch = generatePracticeDeck();
            setDeck(prev => [...prev, ...newBatch]);
            setCurrentIndex(prev => prev + 1);
        }
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            resetBuildState();
            setCurrentIndex(prev => prev - 1);
        }
    };

    const handleCheckWork = () => {
        const result = validateOrder(currentOrder, build);
        setCheckResult(result);
        setIsRevealed(true);
        recordRecipeAttempt(currentOrder.item_id, result.correct);
    };

    const handleSelfGrade = (isCorrect) => {
        recordRecipeAttempt(currentOrder.item_id, isCorrect);
        if (!isCorrect) {
            // Recycle missed card to the back of the deck
            setDeck(prev => [...prev, currentOrder]);
        }
        handleNext();
    };

    if (!currentOrder) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading Training Deck...</div>;

    const ruleSet = getRecipeDetails(currentOrder);
    const masteryData = getMastery();
    const recipeMastery = masteryData[currentOrder.item_id];

    return (
        <div className="practice-screen">
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/')}>
                    <ArrowLeft size={20} /> Back
                </button>
                <h2>Training Mode</h2>
                <span className="deck-counter-badge">
                    Card {currentIndex + 1}
                </span>
            </header>

            {/* Sub-mode & category filter controls */}
            <div className="practice-sub-header">
                <div className="mode-pill-toggle">
                    <button
                        className={`mode-pill ${mode === 'build' ? 'active' : ''}`}
                        onClick={() => { setMode('build'); resetBuildState(); }}
                    >
                        <Layers size={16} /> Build to Learn
                    </button>
                    <button
                        className={`mode-pill ${mode === 'flashcard' ? 'active' : ''}`}
                        onClick={() => { setMode('flashcard'); resetBuildState(); }}
                    >
                        <BookOpen size={16} /> Flashcards
                    </button>
                </div>

                <div className="category-scroll-bar">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.label}
                            className={`cat-chip ${selectedCategory === cat.family ? 'active' : ''}`}
                            onClick={() => setSelectedCategory(cat.family)}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="practice-content-wrap">
                {/* Order prompt card */}
                <div className="training-order-card">
                    <div className="order-header-row">
                        <span className="order-size">{currentOrder.size} {currentOrder.temp}</span>
                        {recipeMastery?.mastered && (
                            <span className="mastered-pill">⭐ Mastered</span>
                        )}
                    </div>
                    <h1 className="order-name">{currentOrder.display_name}</h1>
                    <p className="order-detail">{currentOrder.family.replace(/_/g, ' ')}</p>

                    <div className="order-mods">
                        {currentOrder.customizations?.milkAlt && <span>🥛 {currentOrder.customizations.milkAlt}<br /></span>}
                        {currentOrder.customizations?.extraCream && <span>+ Extra Cream<br /></span>}
                        {currentOrder.customizations?.sf && <span>Sugar Free<br /></span>}
                        {currentOrder.flavors.length > 0 &&
                            (!["ORIGINAL_BREVES", "ORIGINAL_MOCHAS"].includes(currentOrder.family) || isRevealed) && (
                                <span>✨ + {currentOrder.flavors.join(", ")}<br /></span>
                            )}
                    </div>
                </div>

                {mode === 'build' ? (
                    /* Build-to-Learn Mode: Workstation controls + Check My Work */
                    <div className="practice-build-section">
                        <Workstation
                            build={build}
                            setBuild={setBuild}
                            disabled={checkResult !== null}
                        />

                        <div className="practice-actions">
                            {!checkResult ? (
                                <button className="serve-btn" onClick={handleCheckWork}>
                                    CHECK MY WORK 🔍
                                </button>
                            ) : (
                                <div className={`practice-feedback-card ${checkResult.correct ? 'success' : 'error'}`}>
                                    <div className="feedback-status-title">
                                        {checkResult.correct ? (
                                            <>
                                                <Check size={28} /> Correct Recipe!
                                            </>
                                        ) : (
                                            <>
                                                <X size={28} /> Recipe Needs Work!
                                            </>
                                        )}
                                    </div>

                                    {!checkResult.correct && (
                                        <ul className="mistakes-list">
                                            {checkResult.mistakes.map((m, i) => <li key={i}>{m}</li>)}
                                        </ul>
                                    )}

                                    {/* Reveal full recipe below check result */}
                                    <div className="revealed-key-box">
                                        <h4>Expected Recipe Standards:</h4>
                                        <div className="recipe-grid">
                                            <div className="recipe-item">
                                                <span className="label">Scoops</span>
                                                <span className="value">{ruleSet?.expected?.flavor_scoops}</span>
                                                {ruleSet?.expected?.flavor_scoops > 0 && currentOrder.flavors.length > 0 && (
                                                    <span className="sub-value" style={{ display: 'block', fontSize: '0.8rem', opacity: 0.85 }}>
                                                        ({currentOrder.flavors.join(' + ')})
                                                    </span>
                                                )}
                                            </div>
                                            <div className="recipe-item">
                                                <span className="label">Shots</span>
                                                <span className="value">{ruleSet?.expected?.espresso_shots}</span>
                                            </div>
                                            <div className="recipe-item">
                                                <span className="label">Base</span>
                                                <span className="value" style={{ fontSize: '1rem' }}>{ruleSet?.expected?.base}</span>
                                            </div>
                                            <div className="recipe-item">
                                                <span className="label">Liquid</span>
                                                <span className="value">{ruleSet?.fill === 'leave_room' ? 'Leave Room' : `${ruleSet?.fill}oz`}</span>
                                            </div>
                                            <div className="recipe-item">
                                                <span className="label">Line</span>
                                                <span className="value" style={{ fontSize: '0.9rem' }}>{ruleSet?.process}</span>
                                            </div>
                                            {ruleSet?.expected?.concentrate_scoops > 0 && (
                                                <div className="recipe-item">
                                                    <span className="label">Concentrate</span>
                                                    <span className="value">{ruleSet?.expected?.concentrate_scoops}</span>
                                                </div>
                                            )}
                                            {ruleSet?.expected?.tea_bags > 0 && (
                                                <div className="recipe-item">
                                                    <span className="label">Tea Bags</span>
                                                    <span className="value">{ruleSet?.expected?.tea_bags}</span>
                                                </div>
                                            )}
                                            {ruleSet?.expected?.cream_scoops > 0 && (
                                                <div className="recipe-item">
                                                    <span className="label">Cream</span>
                                                    <span className="value">{ruleSet?.expected?.cream_scoops}</span>
                                                </div>
                                            )}
                                        </div>
                                        {ruleSet?.expected?.notes?.length > 0 && (
                                            <div className="recipe-notes-box" style={{ marginTop: '0.75rem', fontSize: '0.9rem', opacity: 0.9 }}>
                                                <strong>Notes:</strong> {ruleSet.expected.notes.join(' | ')}
                                            </div>
                                        )}
                                    </div>

                                    <button className="next-order-btn" onClick={handleNext} style={{ marginTop: '1rem' }}>
                                        Next Order <RefreshCw size={18} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    /* Flashcard Mode: Reveal + Self-grade */
                    <div className="practice-flashcard-section">
                        {!isRevealed ? (
                            <button className="reveal-btn" onClick={() => setIsRevealed(true)}>
                                <Eye size={20} /> Reveal Recipe
                            </button>
                        ) : (
                            <div className="card-back" style={{ width: '100%', marginTop: '0.5rem' }}>
                                <div className="recipe-grid">
                                    <div className="recipe-item">
                                        <span className="label">Flavor Scoops</span>
                                        <span className="value">{ruleSet?.expected?.flavor_scoops}</span>
                                        {ruleSet?.expected?.flavor_scoops > 0 && <span className="sub-value">({currentOrder.flavors.join(' + ')})</span>}
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Espresso Shots</span>
                                        <span className="value">{ruleSet?.expected?.espresso_shots}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Base</span>
                                        <span className="value" style={{ fontSize: '1rem' }}>{ruleSet?.expected?.base || 'None'}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Liquid Amount</span>
                                        <span className="value">{ruleSet?.fill === 'leave_room' ? 'Leave Room' : `${ruleSet?.fill}oz`}</span>
                                    </div>
                                    <div className="recipe-item">
                                        <span className="label">Process / Line</span>
                                        <span className="value" style={{ fontSize: '1rem' }}>{ruleSet?.process}</span>
                                    </div>
                                    {ruleSet?.expected?.concentrate_scoops > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Concentrate</span>
                                            <span className="value">{ruleSet.expected.concentrate_scoops}</span>
                                        </div>
                                    )}
                                    {ruleSet?.expected?.tea_bags > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Tea Bags</span>
                                            <span className="value">{ruleSet.expected.tea_bags}</span>
                                        </div>
                                    )}
                                    {ruleSet?.expected?.cream_scoops > 0 && (
                                        <div className="recipe-item">
                                            <span className="label">Cream Scoops</span>
                                            <span className="value">{ruleSet.expected.cream_scoops}</span>
                                        </div>
                                    )}
                                </div>
                                {ruleSet?.expected?.notes?.length > 0 && (
                                    <div className="recipe-notes-box" style={{ marginTop: '0.75rem', fontSize: '0.9rem', opacity: 0.9 }}>
                                        <strong>Notes:</strong> {ruleSet.expected.notes.join(' | ')}
                                    </div>
                                )}

                                <div className="self-grade-controls">
                                    <button className="grade-btn got-it" onClick={() => handleSelfGrade(true)}>
                                        <Check size={18} /> Got It!
                                    </button>
                                    <button className="grade-btn missed" onClick={() => handleSelfGrade(false)}>
                                        <X size={18} /> Missed It (Recycle)
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Bottom Navigation */}
                <div className="nav-controls" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', width: '100%' }}>
                    <button
                        className="prev-btn"
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        style={{ flex: 1, width: 'auto', minWidth: 0, margin: 0 }}
                    >
                        <ArrowLeft size={18} /> Prev
                    </button>
                    <button
                        className="next-btn"
                        onClick={handleNext}
                        style={{ flex: 1, width: 'auto', minWidth: 0, margin: 0 }}
                    >
                        Skip / Next <RefreshCw size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};
