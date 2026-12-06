import React from 'react';
import { Droplet, Coffee } from 'lucide-react';

export const Workstation = ({ build, setBuild, disabled = false }) => {
    return (
        <div className="work-station">
            {/* Flavor Station */}
            <div className="station flavor-station">
                <h3><Droplet size={18} /> Flavor Scoops</h3>
                <div className="game-controls">
                    <button
                        className="control-btn minus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, scoops: Math.max(0, b.scoops - 1) }))}
                    >
                        -
                    </button>
                    <span className="value-display">{build.scoops}</span>
                    <button
                        className="control-btn plus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, scoops: b.scoops + 1 }))}
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Espresso Station */}
            <div className="station shot-station">
                <h3><Coffee size={18} /> Espresso Shots</h3>
                <div className="button-group">
                    {[0, 2, 3, 4, 6].map(num => (
                        <button
                            key={num}
                            disabled={disabled}
                            className={`choice-btn ${build.shots === num ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, shots: num }))}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>

            {/* Concentrate Station */}
            <div className="station conc-station">
                <h3>Concentrate</h3>
                <div className="game-controls" style={{ marginBottom: '0.5rem' }}>
                    <button
                        className="control-btn minus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, concentrate: Math.max(0, b.concentrate - 1) }))}
                    >
                        -
                    </button>
                    <span className="value-display">{build.concentrate}</span>
                    <button
                        className="control-btn plus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, concentrate: b.concentrate + 1 }))}
                    >
                        +
                    </button>
                </div>
                <div className="button-group wrap">
                    {[0, 2, 3, 4, 5, 6, 8, 9, 12].map(num => (
                        <button
                            key={num}
                            disabled={disabled}
                            className={`choice-btn ${build.concentrate === num ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, concentrate: num }))}
                            style={{ padding: '0.35rem 0.6rem', fontSize: '0.85rem' }}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>

            {/* Cream Station */}
            <div className="station cream-station">
                <h3>Cream Scoops</h3>
                <div className="game-controls">
                    <button
                        className="control-btn minus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, cream: Math.max(0, b.cream - 1) }))}
                    >
                        -
                    </button>
                    <span className="value-display">{build.cream}</span>
                    <button
                        className="control-btn plus"
                        disabled={disabled}
                        onClick={() => setBuild(b => ({ ...b, cream: b.cream + 1 }))}
                    >
                        +
                    </button>
                </div>
            </div>

            {/* Tea Bags Station */}
            <div className="station teabag-station">
                <h3>Tea Bags</h3>
                <div className="button-group">
                    {[0, 1, 2, 3, 4].map(num => (
                        <button
                            key={num}
                            disabled={disabled}
                            className={`choice-btn ${build.teaBags === num ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, teaBags: num }))}
                        >
                            {num}
                        </button>
                    ))}
                </div>
            </div>

            {/* Milk/Base Station */}
            <div className="station milk-station">
                <h3>Base Type</h3>
                <div className="button-group wrap">
                    {[
                        'Smooth Mix', 'Mocha Mix', 'Whole Milk', 'Oat Milk',
                        'Seven Energy', 'Seven Fizz', 'Lemonade', 'Water',
                        'Tea', 'Cold Brew', 'Chai', 'Ice Cream Mix', 'Smoothie Mix'
                    ].map(type => (
                        <button
                            key={type}
                            disabled={disabled}
                            className={`choice-btn ${build.baseType === type ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, baseType: type }))}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            {/* Fill / Size Station */}
            <div className="station fill-station">
                <h3>Liquid Amount (oz)</h3>
                <div className="button-group wrap">
                    {[0, 6, 8, 9, 10, 12, 14, 16, 18].map(num => (
                        <button
                            key={num}
                            disabled={disabled}
                            className={`choice-btn ${build.fillLine === num ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, fillLine: num }))}
                        >
                            {num}
                        </button>
                    ))}
                    <button
                        disabled={disabled}
                        className={`choice-btn ${build.fillLine === "leave_room" ? 'active' : ''}`}
                        onClick={() => setBuild(b => ({ ...b, fillLine: "leave_room" }))}
                        style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                    >
                        Leave Room
                    </button>
                </div>
            </div>

            {/* Process / Action Station */}
            <div className="station preset-station">
                <h3>Line / Action</h3>
                <div className="button-group">
                    {['STEAM LINE', 'MIX LINE', 'FILL LINES', 'CHILLER'].map(action => (
                        <button
                            key={action}
                            disabled={disabled}
                            className={`choice-btn ${build.process === action ? 'active' : ''}`}
                            onClick={() => setBuild(b => ({ ...b, process: action }))}
                        >
                            {action}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};
