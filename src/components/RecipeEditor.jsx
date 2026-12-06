import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import recipes from '../data/recipes.json';

export const RecipeEditor = () => {
    const navigate = useNavigate();
    const [customRecipes, setCustomRecipes] = useState([]);
    const [editingName, setEditingName] = useState(null);
    const [importSearch, setImportSearch] = useState('');
    
    // UI Notifications & Inline Delete States
    const [statusMsg, setStatusMsg] = useState(null); // { text, type: 'success' | 'error' }
    const [confirmDeleteName, setConfirmDeleteName] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        family: 'CUSTOM',
        baseType: 'Whole Milk',
        flavors: '',
        variants: [] // Array of { type: 'Hot', flavorScoops: {S,M,L}, espressoShots: {S,M,L}, liquidAmount: {S,M,L}, ... }
    });

    const showStatus = (text, type = 'success') => {
        setStatusMsg({ text, type });
        setTimeout(() => {
            setStatusMsg(null);
        }, 3000);
    };

    // Load & Migrate Data
    useEffect(() => {
        const saved = localStorage.getItem('custom_recipes');
        if (saved) {
            let parsed = JSON.parse(saved);

            // MIGRATION LOGIC: Check for old schema (display_name)
            let mutated = false;
            parsed = parsed.map(r => {
                if (r.display_name && !r.name) {
                    mutated = true;
                    // Migrate old custom recipe
                    const variants = [];
                    if (r.custom_ruleset?.temps) {
                        Object.values(r.custom_ruleset.temps).forEach(t => {
                            const scoopsComp = t.components.find(c => c.type === 'flavor_scoops');
                            const shotsComp = t.components.find(c => c.type === 'espresso_shots');
                            const liquidComp = t.components.find(c => c.type === 'liquid_oz');

                            variants.push({
                                type: t.temp || 'Hot',
                                flavorScoops: scoopsComp?.by_size || { S: 0, M: 0, L: 0 },
                                espressoShots: shotsComp?.by_size || { S: 0, M: 0, L: 0 },
                                liquidAmount: {
                                    S: liquidComp?.by_size?.S || liquidComp?.value || 0,
                                    M: liquidComp?.by_size?.M || liquidComp?.value || 0,
                                    L: liquidComp?.by_size?.L || liquidComp?.value || 0
                                },
                                creamScoops: { S: 0, M: 0, L: 0 },
                                line: liquidComp?.liquid || 'Fill'
                            });
                        });
                    }

                    return {
                        id: r.id,
                        name: r.display_name,
                        family: r.family || 'CUSTOM',
                        baseType: r.custom_ruleset?.base_label || 'Whole Milk',
                        flavors: r.defaults?.flavors || [],
                        variants: variants.length > 0 ? variants : []
                    };
                }
                return r;
            });

            if (mutated) {
                console.log("Migrated legacy custom recipes to new format.");
                localStorage.setItem('custom_recipes', JSON.stringify(parsed));
            }
            setCustomRecipes(parsed);
        }
    }, []);

    const saveCustomRecipes = (newRecipes) => {
        localStorage.setItem('custom_recipes', JSON.stringify(newRecipes));
        setCustomRecipes(newRecipes);
    };

    // Grouping for Custom List
    const getGroupedRecipes = () => {
        const groups = {};
        customRecipes.forEach(r => {
            if (!groups[r.name]) groups[r.name] = [];
            groups[r.name].push(r);
        });
        return groups;
    };

    const grouped = getGroupedRecipes();

    // Import Standard Recipe Logic
    const handleImport = (standardName) => {
        // Find all variants in recipes.json for this name
        const standardVariants = recipes.filter(r => r.name === standardName);
        if (standardVariants.length === 0) return;

        const first = standardVariants[0];

        // Map to form structure
        const mappedVariants = standardVariants.map(v => ({
            type: v.type,
            flavorScoops: v.flavorScoops,
            espressoShots: v.espressoShots,
            liquidAmount: v.liquidAmount,
            creamScoops: v.creamScoops,
            line: v.line
        }));

        setFormData({
            name: `${first.name} (Copy)`,
            family: first.family,
            baseType: first.baseType || 'Whole Milk',
            flavors: first.flavors ? first.flavors.join(', ') : '',
            variants: mappedVariants
        });
        setImportSearch('');
        showStatus(`Imported "${first.name}" successfully!`, 'success');
    };

    // Get unique standard names for dropdown
    const standardNames = [...new Set(recipes.map(r => r.name))].sort();

    const handleAddVariant = () => {
        setFormData(prev => ({
            ...prev,
            variants: [...prev.variants, {
                type: 'Hot',
                flavorScoops: { S: 1, M: 1, L: 1 },
                espressoShots: { S: 2, M: 2, L: 4 },
                liquidAmount: { S: 8, M: 10, L: 12 },
                creamScoops: { S: 0, M: 0, L: 0 },
                line: 'Steam'
            }]
        }));
    };

    const handleRemoveVariant = (index) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.filter((_, i) => i !== index)
        }));
    };

    const updateVariant = (index, field, value) => {
        const newVariants = [...formData.variants];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setFormData({ ...formData, variants: newVariants });
    };

    const updateVariantSize = (index, category, size, value) => {
        const newVariants = [...formData.variants];
        const val = parseFloat(value);
        newVariants[index] = {
            ...newVariants[index],
            [category]: { ...newVariants[index][category], [size]: isNaN(val) ? 0 : val }
        };
        setFormData({ ...formData, variants: newVariants });
    };

    const handleSave = () => {
        if (!formData.name.trim()) {
            showStatus('Display Name is required', 'error');
            return;
        }

        if (formData.variants.length === 0) {
            showStatus('Add at least one variant (Hot/Iced/etc)', 'error');
            return;
        }

        // Create flat objects
        const newObjects = formData.variants.map(v => {
            const slug = formData.name.toLowerCase().replace(/\s+/g, '_');
            const typeSlug = v.type.toLowerCase();

            return {
                id: `custom_${slug}_${typeSlug}`,
                name: formData.name,
                family: formData.family,
                type: v.type,
                baseType: formData.baseType,
                flavors: formData.flavors.split(',').map(f => f.trim()).filter(f => f),
                toppings: [],
                sweetener: null,

                flavorScoops: v.flavorScoops,
                espressoShots: v.espressoShots,
                liquidAmount: v.liquidAmount,
                creamScoops: v.creamScoops || { S: 0, M: 0, L: 0 },
                concentrateScoops: { S: 0, M: 0, L: 0 },
                teaBags: { S: 0, M: 0, L: 0 },

                flavorOptional: false,
                creamOptional: false,

                line: v.line,
                notes: ''
            };
        });

        // Remove old entries with the same name (edit mode or overwrite)
        const otherRecipes = customRecipes.filter(r => r.name !== (editingName || formData.name));
        const updatedList = [...otherRecipes, ...newObjects];

        saveCustomRecipes(updatedList);
        showStatus(`Recipe "${formData.name}" saved successfully!`, 'success');
        resetForm();
    };

    const resetForm = () => {
        setEditingName(null);
        setConfirmDeleteName(null);
        setFormData({
            name: '',
            family: 'CUSTOM',
            baseType: 'Whole Milk',
            flavors: '',
            variants: []
        });
    };

    const handleEdit = (name) => {
        setEditingName(name);
        setConfirmDeleteName(null);
        const variants = grouped[name];
        if (!variants) return;

        setFormData({
            name: name,
            family: variants[0].family,
            baseType: variants[0].baseType || '',
            flavors: variants[0].flavors ? (Array.isArray(variants[0].flavors) ? variants[0].flavors.join(', ') : variants[0].flavors) : '',
            variants: variants.map(v => ({
                type: v.type,
                flavorScoops: v.flavorScoops,
                espressoShots: v.espressoShots,
                liquidAmount: v.liquidAmount,
                creamScoops: v.creamScoops || { S: 0, M: 0, L: 0 },
                line: v.line
            }))
        });
    };

    const handleDeleteClick = (name, e) => {
        e.stopPropagation();
        if (confirmDeleteName === name) {
            // Confirmed delete
            const newRecipes = customRecipes.filter(r => r.name !== name);
            saveCustomRecipes(newRecipes);
            if (editingName === name) resetForm();
            setConfirmDeleteName(null);
            showStatus(`Deleted recipe "${name}"`, 'success');
        } else {
            // First click asks confirmation
            setConfirmDeleteName(name);
        }
    };

    return (
        <div className="editor-screen">
            <header className="game-header">
                <button className="icon-btn" onClick={() => navigate('/')}><ArrowLeft /> Back</button>
                <h2>Recipe Editor</h2>
                <div style={{ width: 24 }}></div>
            </header>

            <div className="editor-content">
                {/* LIST SIDE */}
                <div className="recipe-list-editor">
                    <h3>Your Recipes ({Object.keys(grouped).length})</h3>
                    {Object.keys(grouped).length === 0 && <p style={{ color: '#888', fontStyle: 'italic' }}>No custom recipes yet.</p>}
                    <div className="recipes-grid">
                        {Object.entries(grouped).map(([name, variants]) => {
                            const isConfirming = confirmDeleteName === name;
                            return (
                                <div key={name} className={`recipe-item-editor ${editingName === name ? 'active' : ''}`} onClick={() => handleEdit(name)}>
                                    <div className="recipe-info">
                                        <h4>{name}</h4>
                                        <div className="tags">
                                            {variants.map(v => (
                                                <span key={v.type} className="tag">{v.type}</span>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="actions" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                        {isConfirming ? (
                                            <button
                                                style={{ background: '#E74C3C', color: '#fff', fontSize: '0.7rem', padding: '2px 6px', borderRadius: '4px', border: 'none', cursor: 'pointer' }}
                                                onClick={(e) => handleDeleteClick(name, e)}
                                            >
                                                Confirm?
                                            </button>
                                        ) : (
                                            <button title="Delete" onClick={(e) => handleDeleteClick(name, e)}><Trash2 size={16} /></button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Import Section */}
                    <div style={{ marginTop: '2rem', borderTop: '1px solid #ccc', paddingTop: '1rem' }}>
                        <h4>Import Standard Recipe</h4>
                        <select
                            onChange={(e) => handleImport(e.target.value)}
                            value={importSearch}
                            style={{ width: '100%', padding: '0.5rem' }}
                        >
                            <option value="">Select a drink to copy...</option>
                            {standardNames.map(name => (
                                <option key={name} value={name}>{name}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* FORM SIDE */}
                <div className="editor-form" style={{ maxHeight: '80vh', overflowY: 'auto' }}>
                    {/* Status notification banner */}
                    {statusMsg && (
                        <div style={{
                            padding: '10px 14px',
                            marginBottom: '1rem',
                            borderRadius: '6px',
                            background: statusMsg.type === 'error' ? '#E74C3C' : '#2ECC71',
                            color: '#111',
                            fontWeight: 'bold',
                            fontSize: '0.9rem'
                        }}>
                            {statusMsg.text}
                        </div>
                    )}

                    <h3 style={{ borderBottom: '2px solid var(--brew-gold)', paddingBottom: '0.5rem' }}>
                        {editingName ? 'Edit Recipe' : 'Add New Recipe'}
                    </h3>

                    <div className="form-group">
                        <label>Display Name</label>
                        <input
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. My Special Drink"
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Family</label>
                            <select
                                value={formData.family}
                                onChange={e => setFormData({ ...formData, family: e.target.value })}
                            >
                                <option value="CUSTOM">Custom</option>
                                <option value="ORIGINAL_BREVES">Original Breves</option>
                                <option value="ORIGINAL_MOCHAS">Original Mochas</option>
                                <option value="CLASSICS_LATTE">Classic Lattes</option>
                                <option value="ENERGY">Seven Energy</option>
                                <option value="FIZZ">Seven Fizz</option>
                                <option value="TEAS">Teas</option>
                                <option value="LEMONADES">Lemonades</option>
                                <option value="SMOOTHIES">Smoothies</option>
                                <option value="SHAKES">Shakes</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label>Base Liquid</label>
                            <input
                                value={formData.baseType}
                                onChange={e => setFormData({ ...formData, baseType: e.target.value })}
                                placeholder="Whole Milk"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Default Flavors (comma separated)</label>
                        <input
                            value={formData.flavors}
                            onChange={e => setFormData({ ...formData, flavors: e.target.value })}
                            placeholder="Irish Cream, Vanilla"
                        />
                    </div>

                    <div className="form-header-row">
                        <h4>Variants</h4>
                        <button className="btn-small" onClick={handleAddVariant}><Plus size={16} /> Add Variant</button>
                    </div>

                    {formData.variants.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '2rem', border: '2px dashed #ccc', borderRadius: '8px', color: '#888' }}>
                            <p>No variants added.</p>
                            <p>Add a "Hot", "Iced", "Chill" version.</p>
                        </div>
                    )}

                    {formData.variants.map((variant, idx) => (
                        <div key={idx} className="temp-card">
                            <div className="temp-header">
                                <select
                                    value={variant.type}
                                    onChange={e => updateVariant(idx, 'type', e.target.value)}
                                    className="temp-select"
                                >
                                    <option value="Hot">Hot</option>
                                    <option value="Iced">Iced</option>
                                    <option value="Chill">Chill</option>
                                    <option value="Freeze">Freeze</option>
                                </select>
                                <input
                                    className="line-input"
                                    placeholder="Line/Action (e.g. Steam, Mix)"
                                    value={variant.line}
                                    onChange={e => updateVariant(idx, 'line', e.target.value)}
                                />
                                <button className="icon-btn-danger" onClick={() => handleRemoveVariant(idx)}><Trash2 size={16} /></button>
                            </div>

                            {/* Matrix Input */}
                            <div className="matrix-grid">
                                <span></span> <span>S</span> <span>M</span> <span>L</span>

                                <span>Flavor Scp</span>
                                <input type="number" value={variant.flavorScoops.S} onChange={e => updateVariantSize(idx, 'flavorScoops', 'S', e.target.value)} />
                                <input type="number" value={variant.flavorScoops.M} onChange={e => updateVariantSize(idx, 'flavorScoops', 'M', e.target.value)} />
                                <input type="number" value={variant.flavorScoops.L} onChange={e => updateVariantSize(idx, 'flavorScoops', 'L', e.target.value)} />

                                <span>Esp Shots</span>
                                <input type="number" value={variant.espressoShots.S} onChange={e => updateVariantSize(idx, 'espressoShots', 'S', e.target.value)} />
                                <input type="number" value={variant.espressoShots.M} onChange={e => updateVariantSize(idx, 'espressoShots', 'M', e.target.value)} />
                                <input type="number" value={variant.espressoShots.L} onChange={e => updateVariantSize(idx, 'espressoShots', 'L', e.target.value)} />

                                <span>Liq/Fill (oz)</span>
                                <input type="number" value={variant.liquidAmount.S} onChange={e => updateVariantSize(idx, 'liquidAmount', 'S', e.target.value)} />
                                <input type="number" value={variant.liquidAmount.M} onChange={e => updateVariantSize(idx, 'liquidAmount', 'M', e.target.value)} />
                                <input type="number" value={variant.liquidAmount.L} onChange={e => updateVariantSize(idx, 'liquidAmount', 'L', e.target.value)} />
                            </div>
                        </div>
                    ))}

                    <div className="form-actions-main">
                        <button className="btn-primary" onClick={handleSave}>
                            <Save size={18} /> {editingName ? 'Update' : 'Save'} Recipe
                        </button>
                        {editingName && (
                            <button className="btn-secondary" onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};