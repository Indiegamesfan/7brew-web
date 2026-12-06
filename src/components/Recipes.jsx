import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, ChevronDown, ChevronUp } from 'lucide-react';
import recipes from '../data/recipes.json';
import { getMastery } from '../utils/storage';

export const Recipes = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [expandedIds, setExpandedIds] = useState([]);
    const [mastery, setMastery] = useState({});

    // Get all items from catalog and localStorage
    const [customItems, setCustomItems] = useState([]);

    useEffect(() => {
        const saved = localStorage.getItem('custom_recipes');
        if (saved) {
            setCustomItems(JSON.parse(saved));
        }
        setMastery(getMastery());
    }, []);

    const allRecipes = [...(recipes || []), ...customItems];

    const getCategory = (family) => {
        if (["ORIGINAL_BREVES", "ORIGINAL_MOCHAS"].includes(family)) return "Originals";
        if (family === "ENERGY" || family === "SEVEN_ENERGY") return "Seven Energy";
        if (["TEAS", "FIZZ", "SEVEN_FIZZ", "LEMONADES"].includes(family)) return "Teas & Fizzes";
        if (["SMOOTHIES", "SHAKES"].includes(family)) return "Smoothies & Shakes";
        if (family && family.startsWith("CLASSICS") && !["CLASSICS_COLD_BREW", "CLASSICS_HOUSE_BLEND"].includes(family)) return "Classics";
        if (["CLASSICS_COLD_BREW", "CLASSICS_HOUSE_BLEND"].includes(family)) return "Coffees";
        return "Other";
    };

    // Group by Category -> Drink Name -> Variants
    const groupedItems = {
        "Originals": {},
        "Seven Energy": {},
        "Teas & Fizzes": {},
        "Smoothies & Shakes": {},
        "Classics": {},
        "Coffees": {},
        "Other": {}
    };

    allRecipes.forEach(recipe => {
        if (recipe.name.toLowerCase().includes(searchTerm.toLowerCase())) {
            const cat = getCategory(recipe.family);
            if (!groupedItems[cat]) groupedItems[cat] = {};

            if (!groupedItems[cat][recipe.name]) {
                groupedItems[cat][recipe.name] = [];
            }
            groupedItems[cat][recipe.name].push(recipe);
        }
    });

    const toggleExpand = (name) => {
        setExpandedIds(prev =>
            prev.includes(name) ? prev.filter(x => x !== name) : [...prev, name]
        );
    };

    return (
        <div className="recipes-screen">
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/')}><ArrowLeft /></button>
                <h2>Recipe Book</h2>
            </header>

            <div className="search-bar">
                <Search size={20} color="#888" />
                <input
                    type="text"
                    placeholder="Search drinks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="recipe-list">
                {Object.entries(groupedItems).map(([category, drinks]) => {
                    const drinkNames = Object.keys(drinks);
                    if (drinkNames.length === 0) return null;

                    return (
                        <div key={category} className="category-section">
                            <h2 className="category-header">{category}</h2>
                            {drinkNames.map(name => (
                                <RecipeCard
                                    key={name}
                                    name={name}
                                    variants={drinks[name]}
                                    expanded={expandedIds.includes(name)}
                                    onToggle={toggleExpand}
                                    mastery={mastery}
                                    onPractice={(family) => navigate('/practice', { state: { allowedFamilies: [family] } })}
                                />
                            ))}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const RecipeCard = ({ name, variants, expanded, onToggle, mastery, onPractice }) => {
    // Determine available temps
    // Sort temps: Hot, Iced, Chill (or derived from type)
    const tempOrder = ['Hot', 'Iced', 'Chill', 'Freeze'];
    const sortedVariants = [...variants].sort((a, b) => {
        const ia = tempOrder.indexOf(a.type);
        const ib = tempOrder.indexOf(b.type);
        if (ia !== -1 && ib !== -1) return ia - ib;
        return a.type.localeCompare(b.type);
    });

    const defaultVariant = sortedVariants[0];
    const [activeType, setActiveType] = useState(defaultVariant.type);

    // If expanded toggles, maybe reset or keep state? 
    // Effect to update activeType if variants change (e.g. search filter updates)
    // but simplified for now.

    const currentVariant = sortedVariants.find(v => v.type === activeType) || defaultVariant;

    const masteredCount = variants.filter(v => mastery[v.id]?.mastered).length;
    const isFullyMastered = masteredCount === variants.length && variants.length > 0;

    return (
        <div className="recipe-card">
            <div className="recipe-header" onClick={() => onToggle(name)}>
                <div>
                    <h3 className="recipe-title" style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap' }}>
                        {name}
                        {isFullyMastered ? (
                            <span style={{ marginLeft: '8px', fontSize: '0.75rem', background: '#2ECC71', color: '#111', padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold' }}>⭐ Mastered</span>
                        ) : masteredCount > 0 ? (
                            <span style={{ marginLeft: '8px', fontSize: '0.75rem', background: '#F5C71A', color: '#111', padding: '2px 8px', borderRadius: '999px', fontWeight: 'bold' }}>🔥 {masteredCount}/{variants.length}</span>
                        ) : null}
                    </h3>
                    {(currentVariant.flavors && currentVariant.flavors.length > 0) && (
                        <div className="recipe-flavors">{currentVariant.flavors.join(' + ')}</div>
                    )}
                </div>
                {expanded ? <ChevronUp /> : <ChevronDown />}
            </div>

            {expanded && (
                <div className="recipe-details">
                    {/* Tabs */}
                    <div className="recipe-tabs">
                        {sortedVariants.map(v => (
                            <button
                                key={v.type}
                                className={`tab-btn ${activeType === v.type ? 'active' : ''}`}
                                onClick={(e) => { e.stopPropagation(); setActiveType(v.type); }}
                            >
                                {v.type}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="tab-content">
                        <RecipeRow variant={currentVariant} />
                    </div>

                    {/* Mastery & Practice Row */}
                    <div className="mastery-practice-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <span style={{ fontSize: '0.85rem', color: '#aaa' }}>
                            Streak: {mastery[currentVariant.id]?.streak || 0} / 3
                        </span>
                        <button
                            className="btn-primary"
                            style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                onPractice(currentVariant.family);
                            }}
                        >
                            Practice This Drink →
                        </button>
                    </div>

                    {/* Global Notes */}
                    {currentVariant.notes && (
                        <div className="notes-section" style={{ marginTop: '1rem' }}>
                            <strong>Notes:</strong>
                            <div className="info-row note">{currentVariant.notes}</div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const RecipeRow = ({ variant }) => {
    if (!variant) return null;

    const sizes = ['S', 'M', 'L'];

    // Helper to format values
    const fmt = (val) => (val === 0 || val === undefined) ? '-' : val;

    return (
        <div>
            {/* Logic Table */}
            <div className="logic-row row-header">
                <span>Size</span>
                <span>Scoops</span>
                <span>Shots</span>
                <span>Milk/Liq</span>
            </div>
            {sizes.map(size => {
                const liqVal = variant.liquidAmount[size];
                let liqDisplay = fmt(liqVal);
                if (liqDisplay !== '-') liqDisplay += 'oz';

                return (
                    <div key={size} className="logic-row">
                        <strong>{size}</strong>
                        <span>
                            {fmt(variant.flavorScoops[size])}
                            {variant.flavorOptional && <span className="highlight-req"> (Opt)</span>}
                        </span>
                        <span>
                            {fmt(variant.espressoShots[size])}
                        </span>
                        <span>
                            {liqDisplay}
                        </span>
                    </div>
                );
            })}

            {/* Base display */}
            {variant.baseType && <div className="info-row"><strong>Base:</strong> {variant.baseType}</div>}

            {/* Line Info */}
            {variant.line && (
                <div className="info-row highlight-line">
                    <strong>Action:</strong> {variant.line}
                </div>
            )}

            {/* Cream scoops if present */}
            {(variant.creamScoops && Object.values(variant.creamScoops).some(v => v > 0)) && (
                <div className="info-row">
                    <strong>Cream:</strong> {variant.creamScoops.S}/{variant.creamScoops.M}/{variant.creamScoops.L}
                    {variant.creamOptional && <span className="highlight-req"> (If Requested)</span>}
                </div>
            )}

            {/* Concentrate scoops if present */}
            {(variant.concentrateScoops && Object.values(variant.concentrateScoops).some(v => v > 0)) && (
                <div className="info-row">
                    <strong>Concentrate:</strong> {variant.concentrateScoops.S}/{variant.concentrateScoops.M}/{variant.concentrateScoops.L}
                </div>
            )}

            {/* Tea Bags if present */}
            {(variant.teaBags && Object.values(variant.teaBags).some(v => v > 0)) && (
                <div className="info-row">
                    <strong>Tea Bags:</strong> {variant.teaBags.S}/{variant.teaBags.M}/{variant.teaBags.L}
                </div>
            )}
        </div>
    );
};