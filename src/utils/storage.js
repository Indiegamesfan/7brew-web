const KEYS = {
  UNLOCKED_SHIFT: 'brew_unlocked_shift',
  SHIFT_RECORDS: 'brew_shift_records',
  MASTERY: 'brew_mastery',
  NICKNAME: 'brew_nickname'
};

export const getUnlockedShift = () => {
  try {
    const val = localStorage.getItem(KEYS.UNLOCKED_SHIFT);
    return val ? parseInt(val, 10) : 1;
  } catch (e) {
    return 1;
  }
};

export const unlockNextShift = (shiftId) => {
  try {
    const current = getUnlockedShift();
    if (shiftId > current) {
      localStorage.setItem(KEYS.UNLOCKED_SHIFT, shiftId.toString());
    }
  } catch (e) {
    console.error('Error saving unlocked shift:', e);
  }
};

export const getShiftRecords = () => {
  try {
    const data = localStorage.getItem(KEYS.SHIFT_RECORDS);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
};

export const saveShiftRecord = (shiftId, tips, accuracy) => {
  try {
    const records = getShiftRecords();
    const prev = records[shiftId] || { tips: 0, accuracy: 0 };
    records[shiftId] = {
      tips: Math.max(prev.tips, tips),
      accuracy: Math.max(prev.accuracy, accuracy),
      cleared: true,
      lastPlayed: new Date().toISOString()
    };
    localStorage.setItem(KEYS.SHIFT_RECORDS, JSON.stringify(records));
  } catch (e) {
    console.error('Error saving shift record:', e);
  }
};

export const getMastery = () => {
  try {
    const data = localStorage.getItem(KEYS.MASTERY);
    return data ? JSON.parse(data) : {};
  } catch (e) {
    return {};
  }
};

export const recordRecipeAttempt = (recipeId, isCorrect) => {
  try {
    const mastery = getMastery();
    const entry = mastery[recipeId] || { streak: 0, mastered: false, attempts: 0, correct: 0 };
    entry.attempts += 1;
    if (isCorrect) {
      entry.correct += 1;
      entry.streak += 1;
      if (entry.streak >= 3) {
        entry.mastered = true;
      }
    } else {
      entry.streak = 0;
    }
    mastery[recipeId] = entry;
    localStorage.setItem(KEYS.MASTERY, JSON.stringify(mastery));
    return entry;
  } catch (e) {
    console.error('Error recording recipe attempt:', e);
    return null;
  }
};

export const getMasteryStats = (totalRecipeCount) => {
  const mastery = getMastery();
  const entries = Object.values(mastery);
  const masteredCount = entries.filter(e => e.mastered).length;
  const pct = totalRecipeCount > 0 ? Math.round((masteredCount / totalRecipeCount) * 100) : 0;
  return {
    masteredCount,
    percentage: pct
  };
};

export const resetProgress = () => {
  try {
    localStorage.removeItem(KEYS.UNLOCKED_SHIFT);
    localStorage.removeItem(KEYS.SHIFT_RECORDS);
    localStorage.removeItem(KEYS.MASTERY);
  } catch (e) {
    console.error('Error resetting progress:', e);
  }
};
