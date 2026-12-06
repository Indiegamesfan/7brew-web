
import recipes from '../data/recipes.json';

// v5 dataset structure - Now using flat recipes list
const sizes = ["S", "M", "L"];

// --- 0. Helper: getAllRecipes ---
export const getAllRecipes = () => {
    try {
        const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('custom_recipes') : null;
        const custom = saved ? JSON.parse(saved) : [];
        return [...(recipes || []), ...(Array.isArray(custom) ? custom : [])];
    } catch (e) {
        return recipes || [];
    }
};

// --- 1. Helper Functions ---

// Evaluate v5 "applies_when" conditions
const checkAppliesWhen = (conditions, context) => {
    if (!conditions || conditions.length === 0) return true;

    // All conditions must be true (AND logic)
    return conditions.every(cond => {
        if (cond.type === 'always') return true;
        if (cond.type === 'family' && context.item) {
            return context.item.family === cond.value;
        }
        if (cond.type === 'tag' && context.item?.tags) {
            // Check if item has the specified tag
            return Object.values(context.item.tags).some(tagArray =>
                Array.isArray(tagArray) ? tagArray.includes(cond.value) : tagArray === cond.value
            );
        }
        if (cond.type === 'expression' && cond.value) {
            try {
                const func = new Function('ticket', 'item', 'return ' + cond.value);
                return func(context.ticket, context.item);
            } catch (e) {
                console.warn(`Evaluation error for "${cond.value}":`, e);
                return false;
            }
        }
        return false;
    });
};

// --- 2. Ticket Generator ---

export const generateOrder = (shiftConfig = null) => {
    const allRecipes = getAllRecipes();
    if (!allRecipes || allRecipes.length === 0) return null;

    // Filter recipes pool if shift has allowed families
    let pool = allRecipes;
    if (shiftConfig && shiftConfig.allowedFamilies && shiftConfig.allowedFamilies.length > 0) {
        pool = allRecipes.filter(r => shiftConfig.allowedFamilies.includes(r.family));
        if (pool.length === 0) pool = allRecipes; // fallback
    }

    // Pick a random recipe variant directly
    const recipe = pool[Math.floor(Math.random() * pool.length)];

    const isKids = recipe.family === "KIDS" || recipe.id === "kids_kids_hot";
    const size = isKids ? "S" : sizes[Math.floor(Math.random() * sizes.length)];

    // Clone flavors to avoid mutating source
    let flavors = recipe.flavors ? [...recipe.flavors] : [];
    const requests = [];
    const mods = [];
    let extraShots = 0;

    // Determine which modifiers are valid
    // Note: family codes are now strictly UPPERCASE in recipes.json
    const milkBasedFamilies = [
        "ORIGINAL_BREVES", "ORIGINAL_MOCHAS", "CLASSICS",
        "CLASSICS_LATTE", "CLASSICS_MOCHA", "CLASSICS_BREVE",
        "CLASSICS_MACCHIATO", "CLASSICS_CAPPUCCINO",
        "CLASSICS_CHAI_LATTE", "CLASSICS_MATCHA_LATTE", "CLASSICS_COCOA"
    ];

    const canHaveSF = [
        "ORIGINAL_BREVES", "ORIGINAL_MOCHAS", "CLASSICS",
        "CLASSICS_LATTE", "CLASSICS_MOCHA", "CLASSICS_BREVE",
        "ENERGY", "FIZZ", "LEMONADES"
    ];

    const isSpecialChill = recipe.type && recipe.type.includes("Chill") && recipe.type !== "Chill";
    const canHaveMilkAlt = !isSpecialChill && milkBasedFamilies.includes(recipe.family);
    const canHaveSugarFree = !isSpecialChill && canHaveSF.includes(recipe.family);

    // Modifier frequency controlled by shift config
    const modRate = shiftConfig ? shiftConfig.modFrequency : 0.15;

    // Random modifiers
    if (canHaveSugarFree && Math.random() < modRate) mods.push("SF");
    if (canHaveMilkAlt && Math.random() < modRate) mods.push("MILK_ALT");

    // Flavor request logic
    if (recipe.flavorOptional && Math.random() < 0.25) {
        requests.push("FLAVOR");
        if (flavors.length === 0) flavors.push("Vanilla");
    }

    // Cream request
    if (recipe.creamOptional && Math.random() < 0.25) {
        requests.push("CREAM");
    }

    const ticket = {
        item_id: recipe.id,
        temp: recipe.type ? recipe.type.toUpperCase() : "HOT",
        size: size,
        set_temp: recipe.type,
        modifiers: mods,
        requests: requests,
        flavors: flavors,
        extra_shots: extraShots,

        // UI metadata
        display_name: recipe.name,
        family: recipe.family,

        customizations: {
            milkAlt: mods.includes("MILK_ALT") ? "Oat Milk" : null,
            extraCream: requests.includes("CREAM"),
            sf: mods.includes("SF")
        }
    };

    return ticket;
};

// --- 2.1 Practice Deck Generator ---
// Generates a shuffled deck of all recipes + interesting variations
export const generatePracticeDeck = () => {
    const allRecipes = getAllRecipes();
    if (!allRecipes || allRecipes.length === 0) return [];

    const deck = [];
    const sizes = ["S", "M", "L"];

    const milkBasedFamilies = [
        "ORIGINAL_BREVES", "ORIGINAL_MOCHAS", "CLASSICS",
        "CLASSICS_LATTE", "CLASSICS_MOCHA", "CLASSICS_BREVE",
        "CLASSICS_MACCHIATO", "CLASSICS_CAPPUCCINO",
        "CLASSICS_CHAI_LATTE", "CLASSICS_MATCHA_LATTE", "CLASSICS_COCOA"
    ];

    const canHaveSF = [
        "ORIGINAL_BREVES", "ORIGINAL_MOCHAS", "CLASSICS",
        "CLASSICS_LATTE", "CLASSICS_MOCHA", "CLASSICS_BREVE",
        "ENERGY", "FIZZ", "LEMONADES"
    ];

    allRecipes.forEach(recipe => {
        const isKids = recipe.family === "KIDS" || recipe.id === "kids_kids_hot";
        const validSizes = isKids ? ["S"] : sizes;
        const isSpecialChill = recipe.type && recipe.type.includes("Chill") && recipe.type !== "Chill";

        // 1. Standard Order (Random Size)
        const size1 = validSizes[Math.floor(Math.random() * validSizes.length)];
        deck.push(createSpecificTicket(recipe, size1, [], []));

        // 2. Flavor Optional Case (Force Flavor)
        if (recipe.flavorOptional) {
            const size2 = validSizes[Math.floor(Math.random() * validSizes.length)];
            deck.push(createSpecificTicket(recipe, size2, [], ["FLAVOR"]));
        }

        // 3. Cream Optional Case (Force Cream)
        if (recipe.creamOptional) {
            const size3 = validSizes[Math.floor(Math.random() * validSizes.length)];
            deck.push(createSpecificTicket(recipe, size3, [], ["CREAM"]));
        }

        // 4. Sugar Free (Occasional) - 20% chance per recipe to add an SF variant
        if (!isSpecialChill && canHaveSF.includes(recipe.family) && Math.random() < 0.2) {
            const size4 = validSizes[Math.floor(Math.random() * validSizes.length)];
            deck.push(createSpecificTicket(recipe, size4, ["SF"], []));
        }

        // 5. Milk Alt (Occasional) - 20% chance
        if (!isSpecialChill && milkBasedFamilies.includes(recipe.family) && Math.random() < 0.2) {
            const size5 = validSizes[Math.floor(Math.random() * validSizes.length)];
            deck.push(createSpecificTicket(recipe, size5, ["MILK_ALT"], []));
        }
    });

    // Validated Fisher-Yates Shuffle
    for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    return deck;
};

// Helper to create specific tickets for the deck
const createSpecificTicket = (recipe, size, mods, requests) => {
    let flavors = recipe.flavors ? [...recipe.flavors] : [];

    // Add default flavor if needed
    if (requests.includes("FLAVOR") && flavors.length === 0) {
        flavors.push("Vanilla");
    }

    return {
        item_id: recipe.id,
        temp: recipe.type ? recipe.type.toUpperCase() : "HOT",
        size: size,
        set_temp: recipe.type,
        modifiers: mods,
        requests: requests,
        flavors: flavors,
        extra_shots: 0,
        display_name: recipe.name,
        family: recipe.family,
        customizations: {
            milkAlt: mods.includes("MILK_ALT") ? "Oat Milk" : null,
            extraCream: requests.includes("CREAM"),
            sf: mods.includes("SF")
        }
    };
};

// --- Helper for UI Presets ---
export const getValidPresets = (ticket) => {
    if (!ticket) return [];

    const allRecipes = getAllRecipes();
    const recipe = allRecipes.find(r => r.id === ticket.item_id);
    if (!recipe) return [];

    const presets = [];

    let lineLabel = recipe.line;
    // Normalize labels
    if (lineLabel === "Steam") lineLabel = "STEAM LINE";
    if (lineLabel === "Mix") lineLabel = "MIX LINE";
    if (lineLabel === "Fill") lineLabel = "FILL LINES";

    let processAction = lineLabel;
    if (lineLabel === "Steam") processAction = "STEAM LINE";
    else if (lineLabel === "Mix") processAction = "MIX LINE";
    else if (lineLabel === "Fill") {
        processAction = "FILL";
        if (recipe.type === "Chill") processAction = "CHILLER";
    }

    presets.push({
        id: recipe.type,
        label: processAction,
        process: processAction,
        temp: recipe.type,
        cream: false
    });

    const canHaveCream = ["ENERGY", "CLASSICS_COLD_BREW", "CLASSICS_HOUSE_BLEND"].includes(recipe.family) ||
        recipe.creamOptional ||
        ticket.requests.includes("CREAM");

    if (canHaveCream) {
        presets.push({
            id: `${recipe.type}_CREAM`,
            label: `${processAction} + CREAM`,
            process: processAction,
            temp: recipe.type,
            cream: true
        });
    }

    return presets;
};

// --- 3. Recipe Details Engine ---

export const getRecipeDetails = (ticket) => {
    if (!ticket) return null;

    const allRecipes = getAllRecipes();
    const recipe = allRecipes.find(r => r.id === ticket.item_id);
    if (!recipe) return null;

    const result = {
        expected: {
            espresso_shots: 0,
            flavor_scoops: 0,
            liquid_oz: 0,
            base: recipe.baseType || "Whole Milk",
            // New explicit fields
            cream_scoops: 0,
            concentrate_scoops: 0,
            tea_bags: 0,

            liquids: [],
            notes: recipe.notes ? [recipe.notes] : [],
            conditionals: [],
            cream: false // Legacy boolean
        },
        standard_amounts: {
            flavor_scoops: recipe.flavorScoops[ticket.size],
            cream_scoops: recipe.creamScoops ? recipe.creamScoops[ticket.size] : 0,
            flavor_optional: recipe.flavorOptional,
            cream_optional: recipe.creamOptional
        },
        required_components: [],
        process: "Build",
        fill: 0,
        allowZeroOrLeaveRoom: false,
        notes: recipe.notes || "",
        toppings: recipe.toppings || [],
        sweetener: recipe.sweetener || null,
        isOriginal: ["ORIGINAL_BREVES", "ORIGINAL_MOCHAS"].includes(recipe.family)
    };

    const size = ticket.size;

    // 1. Flavor Scoops
    let scoops = recipe.flavorScoops[size];

    if (recipe.flavorOptional && !ticket.requests.includes("FLAVOR")) {
        scoops = 0;
    }

    // S.F. and Milk Alt. Mocha Scoops Rule (NEW scoops key.pdf Page 2: Small 1, Medium 2, Large 2)
    const hasSfOrMilkAlt =
        ticket.modifiers?.includes("SF") ||
        ticket.modifiers?.includes("MILK_ALT") ||
        ticket.customizations?.sf ||
        ticket.customizations?.milkAlt;

    if (
        recipe.family === "ORIGINAL_MOCHAS" &&
        (recipe.type === "Hot" || recipe.type === "Iced") &&
        hasSfOrMilkAlt
    ) {
        if (size === "M") {
            scoops = 2;
        }
        result.expected.notes.push("SF/Milk Alt Mocha: 1-2-2 scoops");
    }

    result.expected.flavor_scoops = scoops;
    if (scoops > 0) result.required_components.push("flavor_scoops");

    // 2. Espresso Shots
    let shots = recipe.espressoShots[size];
    if (ticket.extra_shots) shots += ticket.extra_shots;

    result.expected.espresso_shots = shots;
    if (shots > 0) result.required_components.push("espresso_shots");

    // 3. Cream
    let cream = recipe.creamScoops ? recipe.creamScoops[size] : 0;
    if (recipe.creamOptional && ticket.requests.includes("CREAM")) {
        cream = recipe.creamScoops[size];
    } else if (recipe.creamOptional && !ticket.requests.includes("CREAM")) {
        cream = 0;
    }

    result.expected.cream_scoops = cream;
    result.expected.cream = cream > 0;
    if (cream > 0) {
        result.expected.notes.push(`Cream: ${cream} scoops`);
    }

    // 4. Tea Bags
    let teaBags = recipe.teaBags ? recipe.teaBags[size] : 0;
    result.expected.tea_bags = teaBags;

    // 5. Liquids / Fill
    let fillAmount = recipe.liquidAmount[size];
    const lowerNotes = (recipe.notes || "").toLowerCase();

    if (
        fillAmount === 0 &&
        (recipe.line === "Fill" || lowerNotes.includes("leave room") || lowerNotes.includes("leave 2oz gap"))
    ) {
        result.allowZeroOrLeaveRoom = true;
    }

    // Handle "Leave Room" / "Leave 2oz gap" logic
    if (fillAmount === 0 && (lowerNotes.includes("leave room") || lowerNotes.includes("leave 2oz gap"))) {
        fillAmount = "leave_room";
    }

    // Concentrate
    let concAmount = recipe.concentrateScoops[size];
    result.expected.concentrate_scoops = concAmount;

    if (concAmount > 0) {
        if (recipe.name.includes("Matcha")) {
            result.expected.notes.push(`Matcha: ${concAmount} scoops`);
        } else if (recipe.name.includes("Chai") || recipe.family === "SMOOTHIES" || recipe.family === "LEMONADES") {
            let concName = "Concentrate";
            if (recipe.name.includes("Chai")) concName = "Chai Concentrate";
            if (recipe.family === "LEMONADES") concName = "Lemon Concentrate";
            if (recipe.family === "SMOOTHIES") concName = "Smoothie Mix";

            result.expected.liquids.push({ name: concName, amount: concAmount });
        }
    }

    result.fill = fillAmount;
    if (fillAmount !== 0 && fillAmount !== "leave_room") {
        result.required_components.push("liquid_oz");
    }

    // Base Liquid
    let baseName = recipe.baseType;
    if (ticket.customizations?.milkAlt && ["Smooth Mix", "Mocha Mix", "Whole Milk", "Req Milk", "Requested", "Requested Milk"].includes(baseName)) {
        baseName = ticket.customizations.milkAlt;
    } else if (baseName === "Req Milk" || baseName === "Requested Milk" || baseName === "Requested") {
        baseName = ticket.customizations?.milkAlt || "Whole Milk";
    }
    result.expected.base = baseName;

    // 6. Process
    let proc = recipe.line;
    if (proc === "Steam") proc = "STEAM LINE";
    if (proc === "Mix") proc = "MIX LINE";
    if (proc === "Fill") proc = recipe.type === "Chill" ? "CHILLER" : "FILL";

    result.process = proc;

    return result;
};

// --- 4. Validator Function ---

export const validateOrder = (ticket, input) => {
    const mistakes = [];
    const recipe = getRecipeDetails(ticket);

    if (!recipe) return { correct: false, mistakes: ["System Error"] };

    const expected = recipe.expected;

    // Scoops
    if (input.scoops !== expected.flavor_scoops) {
        mistakes.push(`Incorrect Flavor Scoops: Needed ${expected.flavor_scoops}, gave ${input.scoops}`);
    }

    // Shots
    if (input.shots !== expected.espresso_shots) {
        mistakes.push(`Incorrect Espresso Shots: Needed ${expected.espresso_shots}, gave ${input.shots}`);
    }

    // Cream (Number validation instead of boolean)
    if (input.cream !== expected.cream_scoops) {
        mistakes.push(`Incorrect Cream: Needed ${expected.cream_scoops}, gave ${input.cream}`);
    }

    // Concentrate
    if (input.concentrate !== expected.concentrate_scoops) {
        mistakes.push(`Incorrect Concentrate: Needed ${expected.concentrate_scoops}, gave ${input.concentrate}`);
    }

    // Tea Bags
    if (input.teaBags !== expected.tea_bags) {
        mistakes.push(`Incorrect Tea Bags: Needed ${expected.tea_bags}, gave ${input.teaBags}`);
    }

    // Base
    let expectedBase = expected.base || "Whole Milk";
    const normalize = (s) => s ? s.toLowerCase().trim() : "";

    const inputBase = normalize(input.baseType);
    let matchBase = normalize(expectedBase);

    // Aliases
    const aliases = {
        "cold brew": "cold brew",
        "7 energy": "seven energy",
        "sparkling water": "seven fizz",
        "lemonade / lemon concentrate": "lemonade",
        "tea / water": "tea",
        "espresso + water": "water",
        "chai latte (1/2 concentrate + 1/2 milk)": "chai",
        "chai latte": "chai",
        "chai": "chai",
        "matcha + milk": "matcha",
        "ice cream mix": "ice cream mix",
        "shake mix": "ice cream mix",
        "smoothie mix": "smoothie mix",
        "smoothie mix (+ ice cream mix if requested)": "smoothie mix",
        "oat milk": "oat milk",
        "req milk": "whole milk",
        "requested milk": "whole milk",
        "bunn water": "water",
        "ice water": "water",
        "chai pre-mix": "chai",
        "sparkl water": "seven fizz"
    };

    if (aliases[matchBase]) matchBase = aliases[matchBase];
    // Also normalize input if possible or keep loose

    let baseCorrect = inputBase === matchBase;

    if (!baseCorrect) {
        if (matchBase.includes("smooth") && inputBase.includes("smooth")) baseCorrect = true;
        if (matchBase.includes("mocha") && inputBase.includes("mocha")) baseCorrect = true;
        if (matchBase.includes("whole milk") && inputBase === "whole milk") baseCorrect = true;

        if (matchBase.includes("water") && inputBase === "water") baseCorrect = true;
        if (matchBase.includes("tea") && inputBase === "tea") baseCorrect = true;
    }

    if (!baseCorrect) {
        mistakes.push(`Wrong Base: Needed ${expectedBase}, used ${input.baseType}`);
    }

    // Fill
    let expectedFill = recipe.fill;
    const fillValid =
        input.fillLine === expectedFill ||
        (recipe.allowZeroOrLeaveRoom && (input.fillLine === 0 || input.fillLine === "leave_room"));

    if (!fillValid) {
        let displayExpect = expectedFill;
        if (displayExpect === "leave_room") displayExpect = "Leave Room";

        const displayUsed = input.fillLine === "leave_room" ? "Leave Room" : input.fillLine;
        mistakes.push(`Incorrect Liquid Amount: Needed ${displayExpect}, used ${displayUsed}`);
    }

    // Process
    const normProc = (p) => (p === "FILL LINES" ? "FILL" : (p || ""));
    if (normProc(input.process) !== normProc(recipe.process)) {
        mistakes.push(`Wrong Action: Needed ${recipe.process}, used ${input.process || 'None'}`);
    }

    return { correct: mistakes.length === 0, mistakes };
};
