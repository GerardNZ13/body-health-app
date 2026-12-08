import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'body-health-app-data'
const STORAGE_KEY_CURRENT = STORAGE_KEY + '-current'

function dataKey(code) {
  return `${STORAGE_KEY}-data-${code}`
}

/** Alphanumeric set that avoids ambiguous chars (no 0/O, 1/I/L). */
const PROFILE_CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

/** Generate a profile code (10 chars). Uses crypto.getRandomValues when available for secure randomness. */
export function generateProfileCode() {
  const length = 10
  const chars = PROFILE_CODE_CHARS
  let code = ''
  const array = new Uint32Array(length)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array)
    for (let i = 0; i < length; i++) {
      code += chars.charAt(array[i] % chars.length)
    }
  } else {
    for (let i = 0; i < length; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
  }
  return code
}

/**
 * Store schema aligned to the two log tables:
 * - Log 1: Weight & Mass Campaign → log1WeightCampaign[]
 * - Log 2: Volume & Measurement Delta → log2MeasurementDelta[]
 * No seed data: each person starts with empty logs for a unique experience.
 * profileCode: null = no profile selected (show gate); string = current profile, data in localStorage under data-{code}.
 */
const defaultState = {
  profileCode: null,
  /** Log 1: The Weight & Mass Campaign. Each entry: { date, phase, value, note } */
  log1WeightCampaign: [],
  /** Log 2: The Volume & Measurement Delta. Each entry: { date, name, value, unit } */
  log2MeasurementDelta: [],
  exerciseGoals: {
    /** Steps / rings only shown on Exercise when set in Personal (0 = hidden) */
    stepsDaily: 0,
    activityKcalDaily: 0,
    workoutMinsDaily: 0,
    movementHoursDaily: 0,
    pplRotation: [],
    customGoals: [],
    equipment: [],
    /** When true, sync steps from Google Fit every hour while the app is open */
    autoSyncSteps: false,
    /** Last time steps were synced from Google Fit (ISO string) */
    stepsLastSyncedAt: null,
  },
  exerciseLogs: [], // { date, steps?, activityKcal?, workoutMins?, movementHours?, workoutType?, tier?, exercisesDone? }
  /** Last "Get workout" result (structured) for quick-log from suggestion */
  lastWorkoutResult: null,
  nutritionLogs: [], // { date, entries: [{ name, barcode?, calories, protein, carbs, fat, ... }] }
  nutritionTargets: {
    calories: 2200,
    protein: 150,
    carbs: 250,
    fat: 70,
  },
  /** Favourite foods for quick-add on Nutrition page */
  nutritionFavourites: [],
  /** Meal combos: named sets of foods added together. Each combo: { id, name, items: [{ name, calories, protein, carbs?, fat? }] } */
  nutritionMealCombos: [],
  aiApiKey: '',
  aiProvider: 'gemini',
  aiInsights: null,
  /** Last AI-generated workout suggestion (Bronze/Gold/Platinum) for Exercise page */
  exerciseSuggestion: null,
  /** Custom exercise library from "Update workout suggestions" (AI). Same shape as exercises.js. Null = use baseline. */
  customExerciseLibrary: null,
  /** Body check-ins: one per day. Each entry: { date: 'YYYY-MM-DD', regions: { [regionId]: 'none'|'sore'|'iffy'|'painful'|'weak' }, clotCheck?: 'yes'|'no' } */
  bodyCheckIns: [],
  /** GP or physio clearances per held move group: { [groupId]: { by, on } }. A group without both stays held. */
  moveClearances: {},
  /** Sunday check-ins: { date, did, weightKg?, bodyFatPct?, legs, back, gut, energy, win } */
  weeklyCheckIns: [],
  /** Personal details: used for BMI, rate-of-loss, insights and AI. */
  personalDetails: {
    age: null,
    heightCm: null,
    startingWeightKg: null,
    goalWeightKg: null,
    goalExerciseLevel: 'Gold', // Bronze | Gold | Platinum — activity level you want to be at
    /** No longer read: the loss-rate setting is gone. Kept so saved profiles and exports round-trip unchanged. */
    desiredLossRateTier: 'Gold',
    /** IANA timezone e.g. Pacific/Auckland; used for "today" and all date display. */
    timeZone: 'Pacific/Auckland',
    /** "About me, for the coach": free text kept on this device and in exports; sent to AI only on a button press. */
    coachNotes: '',
    /** Calorie target set by a GP or dietitian: { kcal, by, on }. Null = no calorie target anywhere in the app. */
    calorieTarget: null,
    /** Name shown on the together tick, e.g. "Dad" or a friend's name. */
    togetherWith: '',
  },
}

/** Export file format version for import validation and future migrations. */
export const EXPORT_VERSION = 1

/** Build the payload we persist for a profile (no profileCode). */
function buildPersistPayload(state) {
  return {
    log1WeightCampaign: state.log1WeightCampaign,
    log2MeasurementDelta: state.log2MeasurementDelta,
    exerciseGoals: state.exerciseGoals,
    exerciseLogs: state.exerciseLogs,
    bodyCheckIns: state.bodyCheckIns || [],
    moveClearances: state.moveClearances || {},
    weeklyCheckIns: state.weeklyCheckIns || [],
    nutritionLogs: state.nutritionLogs,
    nutritionTargets: state.nutritionTargets,
    nutritionFavourites: state.nutritionFavourites,
    nutritionMealCombos: state.nutritionMealCombos,
    exerciseSuggestion: state.exerciseSuggestion,
    customExerciseLibrary: state.customExerciseLibrary,
    lastWorkoutResult: state.lastWorkoutResult,
    personalDetails: state.personalDetails,
    aiApiKey: state.aiApiKey,
    aiProvider: state.aiProvider,
  }
}

function omitAiKey(payload) {
  const { aiApiKey: _omitted, ...rest } = payload
  return rest
}

/** Migrate parsed blob to full state shape (no profileCode in blob). */
function migrateParsedState(parsed) {
  const migrated = { ...defaultState, ...parsed }
  if (parsed.personalDetails && typeof parsed.personalDetails === 'object') {
    migrated.personalDetails = { ...defaultState.personalDetails, ...parsed.personalDetails }
  }
  if (parsed.exerciseGoals) {
    migrated.exerciseGoals = {
      ...defaultState.exerciseGoals,
      ...parsed.exerciseGoals,
      equipment: Array.isArray(parsed.exerciseGoals.equipment) ? parsed.exerciseGoals.equipment : [],
      autoSyncSteps: !!parsed.exerciseGoals.autoSyncSteps,
      stepsLastSyncedAt: parsed.exerciseGoals.stepsLastSyncedAt ?? null,
      activityKcalDaily: parsed.exerciseGoals.activityKcalDaily ?? defaultState.exerciseGoals.activityKcalDaily,
      workoutMinsDaily: parsed.exerciseGoals.workoutMinsDaily ?? defaultState.exerciseGoals.workoutMinsDaily,
      movementHoursDaily: parsed.exerciseGoals.movementHoursDaily ?? defaultState.exerciseGoals.movementHoursDaily,
    }
  }
  if (parsed.weight && !parsed.log1WeightCampaign) {
    migrated.log1WeightCampaign = parsed.weight
  }
  if (parsed.measurements && !parsed.log2MeasurementDelta) {
    migrated.log2MeasurementDelta = parsed.measurements
  }
  if (!Array.isArray(migrated.log1WeightCampaign)) {
    migrated.log1WeightCampaign = []
  }
  if (!Array.isArray(migrated.log2MeasurementDelta)) {
    migrated.log2MeasurementDelta = []
  }
  if (!Array.isArray(migrated.nutritionFavourites)) {
    migrated.nutritionFavourites = []
  }
  if (!Array.isArray(migrated.nutritionMealCombos)) {
    migrated.nutritionMealCombos = []
  }
  if (!Array.isArray(migrated.bodyCheckIns)) {
    migrated.bodyCheckIns = []
  }
  if (!migrated.moveClearances || typeof migrated.moveClearances !== 'object' || Array.isArray(migrated.moveClearances)) {
    migrated.moveClearances = {}
  }
  if (!Array.isArray(migrated.weeklyCheckIns)) {
    migrated.weeklyCheckIns = []
  }
  return migrated
}

/** True if profile has no meaningful data (recovery candidate from legacy). */
function isProfileEmpty(state) {
  const hasWeight = state.log1WeightCampaign?.length > 0
  const hasNutrition = state.nutritionLogs?.length > 0
  const hasExercise = state.exerciseLogs?.length > 0
  const hasPersonal = state.personalDetails && (
    state.personalDetails.age != null ||
    state.personalDetails.heightCm != null ||
    state.personalDetails.goalWeightKg != null
  )
  return !hasWeight && !hasNutrition && !hasExercise && !hasPersonal
}

/** Restore from legacy key into state, preserve profileCode, remove legacy key. */
function restoreFromLegacy(code) {
  const legacyRaw = localStorage.getItem(STORAGE_KEY)
  if (!legacyRaw) return null
  try {
    const parsed = JSON.parse(legacyRaw)
    const migrated = migrateParsedState(parsed)
    const legacyKey = localStorage.getItem(STORAGE_KEY + '-apikey')
    const legacyProvider = localStorage.getItem(STORAGE_KEY + '-ai-provider')
    if (legacyKey) migrated.aiApiKey = legacyKey
    if (legacyProvider === 'openai' || legacyProvider === 'gemini') migrated.aiProvider = legacyProvider
    localStorage.setItem(dataKey(code), JSON.stringify(buildPersistPayload(migrated)))
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (_) {}
    return { ...migrated, profileCode: code }
  } catch (_) {
    return null
  }
}

/** Load state for initial render: use current profile code and data from localStorage. */
function loadState() {
  try {
    let code = localStorage.getItem(STORAGE_KEY_CURRENT)
    if (!code || !code.trim()) {
      // No profile code: try to migrate legacy single-key data into a new profile
      const legacyRaw = localStorage.getItem(STORAGE_KEY)
      if (legacyRaw) {
        const restored = restoreFromLegacy(generateProfileCode())
        if (restored) {
          localStorage.setItem(STORAGE_KEY_CURRENT, restored.profileCode)
          return restored
        }
      }
      return { ...defaultState, profileCode: null }
    }
    const raw = localStorage.getItem(dataKey(code))
    if (raw) {
      const parsed = JSON.parse(raw)
      const migrated = migrateParsedState(parsed)
      // Recovery: if current profile is empty but old key still has data, restore it
      if (isProfileEmpty(migrated) && localStorage.getItem(STORAGE_KEY)) {
        const restored = restoreFromLegacy(code)
        if (restored) return restored
      }
      return { ...migrated, profileCode: code }
    }
    // Code exists but no data yet: try to restore from legacy (e.g. they created profile before migration ran)
    if (localStorage.getItem(STORAGE_KEY)) {
      const restored = restoreFromLegacy(code)
      if (restored) return restored
    }
    return { ...defaultState, profileCode: code }
  } catch (_) {}
  return { ...defaultState, profileCode: null }
}

function saveState(state) {
  if (!state.profileCode) return
  try {
    const toSave = buildPersistPayload(state)
    localStorage.setItem(dataKey(state.profileCode), JSON.stringify(toSave))
    localStorage.setItem(STORAGE_KEY_CURRENT, state.profileCode)
  } catch (_) {}
}

const HealthContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_WEIGHT':
      return {
        ...state,
        log1WeightCampaign: [...state.log1WeightCampaign, { date: action.date, value: action.value, note: action.note || '', phase: action.phase || '' }].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        ),
      }
    case 'ADD_MEASUREMENT':
      return {
        ...state,
        log2MeasurementDelta: [
          ...state.log2MeasurementDelta,
          {
            date: action.date,
            name: action.name,
            value: action.value,
            unit: action.unit || 'cm',
          },
        ].sort((a, b) => new Date(a.date) - new Date(b.date)),
      }
    case 'UPDATE_WEIGHT':
      return {
        ...state,
        log1WeightCampaign: state.log1WeightCampaign
          .map((e) => (e.date === action.oldDate ? { date: action.date, value: action.value, note: action.note || '', phase: action.phase || '' } : e))
          .sort((a, b) => new Date(a.date) - new Date(b.date)),
      }
    case 'DELETE_WEIGHT':
      return {
        ...state,
        log1WeightCampaign: state.log1WeightCampaign.filter((e) => e.date !== action.date),
      }
    case 'UPDATE_MEASUREMENT':
      return {
        ...state,
        log2MeasurementDelta: state.log2MeasurementDelta
          .map((e) => {
            if (e.date !== action.oldDate || e.name !== action.oldName) return e
            return { date: action.date, name: action.name, value: action.value, unit: action.unit || 'cm' }
          })
          .sort((a, b) => new Date(a.date) - new Date(b.date)),
      }
    case 'DELETE_MEASUREMENT':
      return {
        ...state,
        log2MeasurementDelta: state.log2MeasurementDelta.filter((e) => !(e.date === action.date && e.name === action.name)),
      }
    case 'SET_GOALS':
      return { ...state, exerciseGoals: { ...state.exerciseGoals, ...action.payload } }
    case 'LOG_EXERCISE':
      return {
        ...state,
        exerciseLogs: [...state.exerciseLogs, action.payload].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        ),
      }
    case 'UPDATE_EXERCISE_LOG':
      return {
        ...state,
        exerciseLogs: state.exerciseLogs.map((log) =>
          log.date === action.date ? { ...log, ...action.payload } : log
        ),
      }
    case 'ADD_NUTRITION_ENTRY':
      return {
        ...state,
        nutritionLogs: (() => {
          const date = action.date
          const existing = state.nutritionLogs.find((l) => l.date === date)
          const entry = action.entry
          if (existing) {
            return state.nutritionLogs.map((l) =>
              l.date === date ? { ...l, entries: [...l.entries, entry] } : l
            )
          }
          return [...state.nutritionLogs, { date, entries: [entry] }].sort(
            (a, b) => new Date(a.date) - new Date(b.date)
          )
        })(),
      }
    case 'SET_DAY_HYDRATION': {
      const { date, hydrationCheck, refills } = action.payload
      const existing = state.nutritionLogs.find((l) => l.date === date)
      const next = {
        hydrationCheck: hydrationCheck !== undefined ? hydrationCheck : existing?.hydrationCheck,
        refills: refills !== undefined ? refills : existing?.refills,
      }
      if (existing) {
        return {
          ...state,
          nutritionLogs: state.nutritionLogs.map((l) =>
            l.date === date ? { ...l, ...next } : l
          ),
        }
      }
      return {
        ...state,
        nutritionLogs: [...state.nutritionLogs, { date, entries: [], ...next }].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        ),
      }
    }
    case 'SET_NUTRITION_TARGETS':
      return { ...state, nutritionTargets: { ...state.nutritionTargets, ...action.payload } }
    case 'ADD_NUTRITION_FAVOURITE': {
      const entry = action.payload
      const id = entry.id || entry.barcode || `fav-${(entry.name || '').replace(/\s+/g, '-')}`
      const existing = state.nutritionFavourites.some((f) => (f.id || f.barcode) === (entry.id || entry.barcode) || (f.name === entry.name && (f.barcode || '') === (entry.barcode || '')))
      if (existing) return state
      return { ...state, nutritionFavourites: [...state.nutritionFavourites, { ...entry, id }] }
    }
    case 'REMOVE_NUTRITION_FAVOURITE':
      return {
        ...state,
        nutritionFavourites: state.nutritionFavourites.filter(
          (f) => f.id !== action.payload && f.barcode !== action.payload
        ),
      }
    case 'ADD_MEAL_COMBO': {
      const combo = action.payload
      const id = combo.id || `combo-${Date.now()}`
      return {
        ...state,
        nutritionMealCombos: [...(state.nutritionMealCombos || []), { ...combo, id }],
      }
    }
    case 'REMOVE_MEAL_COMBO':
      return {
        ...state,
        nutritionMealCombos: (state.nutritionMealCombos || []).filter((c) => c.id !== action.payload),
      }
    case 'SET_AI_KEY':
      return { ...state, aiApiKey: action.payload }
    case 'SET_AI_PROVIDER':
      return { ...state, aiProvider: action.payload }
    case 'SET_AI_INSIGHTS':
      return { ...state, aiInsights: action.payload }
    case 'SET_EXERCISE_SUGGESTION':
      return { ...state, exerciseSuggestion: action.payload }
    case 'SET_EXERCISE_LIBRARY':
      return { ...state, customExerciseLibrary: action.payload }
    case 'SET_LAST_WORKOUT_RESULT':
      return { ...state, lastWorkoutResult: action.payload }
    case 'SET_BODY_CHECK_IN': {
      const { date, regions } = action.payload
      const existing = (state.bodyCheckIns || []).find((e) => e.date === date)
      const rest = (state.bodyCheckIns || []).filter((e) => e.date !== date)
      const keep = existing?.clotCheck ? { clotCheck: existing.clotCheck } : {}
      const next = Object.keys(regions).length > 0 || keep.clotCheck ? [...rest, { date, regions, ...keep }] : rest
      return { ...state, bodyCheckIns: next }
    }
    case 'SET_CLOT_CHECK': {
      const { date, answer } = action.payload
      const existing = (state.bodyCheckIns || []).find((e) => e.date === date)
      const rest = (state.bodyCheckIns || []).filter((e) => e.date !== date)
      return { ...state, bodyCheckIns: [...rest, { date, regions: existing?.regions || {}, clotCheck: answer }] }
    }
    case 'SET_MOVE_CLEARANCE': {
      const { groupId, record } = action.payload
      const next = { ...(state.moveClearances || {}) }
      if (record) next[groupId] = { by: record.by, on: record.on }
      else delete next[groupId]
      return { ...state, moveClearances: next }
    }
    case 'SET_DAY_GUT': {
      const { date, gut } = action.payload
      const existing = state.nutritionLogs.find((l) => l.date === date)
      const merged = { ...(existing?.gut || {}), ...gut }
      if (existing) {
        return { ...state, nutritionLogs: state.nutritionLogs.map((l) => (l.date === date ? { ...l, gut: merged } : l)) }
      }
      return {
        ...state,
        nutritionLogs: [...state.nutritionLogs, { date, entries: [], gut: merged }].sort((a, b) => new Date(a.date) - new Date(b.date)),
      }
    }
    case 'SET_ENTRY_TAGS': {
      const { date, index, tags } = action.payload
      return {
        ...state,
        nutritionLogs: state.nutritionLogs.map((l) =>
          l.date === date ? { ...l, entries: l.entries.map((e, i) => (i === index ? { ...e, tags } : e)) } : l
        ),
      }
    }
    case 'ADD_MOVE': {
      const { date, move } = action.payload
      const existing = state.exerciseLogs.find((l) => l.date === date)
      if (existing) {
        return {
          ...state,
          exerciseLogs: state.exerciseLogs.map((l) => {
            if (l.date !== date) return l
            // Moving on a day planned as rest turns it into a moved day.
            const { workoutType, ...withoutType } = l
            const base = workoutType === 'Rest' ? withoutType : l
            return { ...base, moves: [...(l.moves || []), move] }
          }),
        }
      }
      return {
        ...state,
        exerciseLogs: [...state.exerciseLogs, { date, moves: [move] }].sort((a, b) => new Date(a.date) - new Date(b.date)),
      }
    }
    case 'REMOVE_MOVE': {
      const { date, index } = action.payload
      return {
        ...state,
        exerciseLogs: state.exerciseLogs.map((l) => (l.date === date ? { ...l, moves: (l.moves || []).filter((_, i) => i !== index) } : l)),
      }
    }
    case 'SET_REST_DAY': {
      const { date, rest } = action.payload
      const existing = state.exerciseLogs.find((l) => l.date === date)
      if (rest) {
        if (existing) {
          return { ...state, exerciseLogs: state.exerciseLogs.map((l) => (l.date === date ? { ...l, workoutType: 'Rest' } : l)) }
        }
        return {
          ...state,
          exerciseLogs: [...state.exerciseLogs, { date, workoutType: 'Rest' }].sort((a, b) => new Date(a.date) - new Date(b.date)),
        }
      }
      if (!existing || existing.workoutType !== 'Rest') return state
      const { workoutType, ...withoutType } = existing
      return { ...state, exerciseLogs: state.exerciseLogs.map((l) => (l.date === date ? withoutType : l)) }
    }
    case 'SET_WEEKLY_CHECK_IN': {
      const entry = action.payload
      const rest = (state.weeklyCheckIns || []).filter((c) => c.date !== entry.date)
      return { ...state, weeklyCheckIns: [...rest, entry].sort((a, b) => new Date(a.date) - new Date(b.date)) }
    }
    case 'UPSERT_WEIGHT': {
      // One weigh-in per date: edit and delete find entries by date.
      const { date, value, phase } = action
      const existing = state.log1WeightCampaign.find((e) => e.date === date)
      const others = state.log1WeightCampaign.filter((e) => e.date !== date)
      return {
        ...state,
        log1WeightCampaign: [...others, { date, value, note: existing?.note || '', phase: existing?.phase || phase || '' }].sort(
          (a, b) => new Date(a.date) - new Date(b.date)
        ),
      }
    }
    case 'SET_PERSONAL_DETAILS':
      return { ...state, personalDetails: { ...state.personalDetails, ...action.payload } }
    case 'CREATE_PROFILE':
      return { ...defaultState, profileCode: action.payload.code }
    case 'LOAD_PROFILE':
      return { ...defaultState, ...action.payload.state, profileCode: action.payload.code }
    case 'CLEAR_PROFILE':
      return { ...defaultState, profileCode: null }
    case 'REHYDRATE':
      return { ...defaultState, ...action.payload }
    default:
      return state
  }
}

export function HealthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, defaultState, loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const addWeight = useCallback((date, value, note, phase) => {
    dispatch({ type: 'ADD_WEIGHT', date, value, note, phase: phase || '' })
  }, [])
  const addMeasurement = useCallback((date, name, value, unit) => {
    dispatch({ type: 'ADD_MEASUREMENT', date, name, value, unit })
  }, [])
  const updateWeight = useCallback((oldDate, date, value, note, phase) => {
    dispatch({ type: 'UPDATE_WEIGHT', oldDate, date, value, note, phase: phase || '' })
  }, [])
  const deleteWeight = useCallback((date) => {
    dispatch({ type: 'DELETE_WEIGHT', date })
  }, [])
  const updateMeasurement = useCallback((oldDate, oldName, date, name, value, unit) => {
    dispatch({ type: 'UPDATE_MEASUREMENT', oldDate, oldName, date, name, value, unit: unit || 'cm' })
  }, [])
  const deleteMeasurement = useCallback((date, name) => {
    dispatch({ type: 'DELETE_MEASUREMENT', date, name })
  }, [])
  const setGoals = useCallback((payload) => dispatch({ type: 'SET_GOALS', payload }), [])
  const logExercise = useCallback((payload) => dispatch({ type: 'LOG_EXERCISE', payload }), [])
  const updateExerciseLog = useCallback((date, payload) => {
    dispatch({ type: 'UPDATE_EXERCISE_LOG', date, payload })
  }, [])
  const addNutritionEntry = useCallback((date, entry) => {
    dispatch({ type: 'ADD_NUTRITION_ENTRY', date, entry })
  }, [])
  const setDayHydration = useCallback((date, payload) => {
    dispatch({ type: 'SET_DAY_HYDRATION', payload: { date, ...payload } })
  }, [])
  const setNutritionTargets = useCallback((payload) => {
    dispatch({ type: 'SET_NUTRITION_TARGETS', payload })
  }, [])
  const addNutritionFavourite = useCallback((entry) => {
    dispatch({ type: 'ADD_NUTRITION_FAVOURITE', payload: entry })
  }, [])
  const removeNutritionFavourite = useCallback((idOrBarcode) => {
    dispatch({ type: 'REMOVE_NUTRITION_FAVOURITE', payload: idOrBarcode })
  }, [])
  const addMealCombo = useCallback((combo) => {
    dispatch({ type: 'ADD_MEAL_COMBO', payload: combo })
  }, [])
  const removeMealCombo = useCallback((id) => {
    dispatch({ type: 'REMOVE_MEAL_COMBO', payload: id })
  }, [])
  const setAiApiKey = useCallback((key) => {
    dispatch({ type: 'SET_AI_KEY', payload: key || '' })
  }, [])
  const setAiProvider = useCallback((provider) => {
    if (provider === 'openai' || provider === 'gemini') {
      dispatch({ type: 'SET_AI_PROVIDER', payload: provider })
    }
  }, [])

  const createProfile = useCallback((code) => {
    dispatch({ type: 'CREATE_PROFILE', payload: { code: code.trim().toUpperCase() } })
  }, [])
  const loadProfile = useCallback((code) => {
    const c = code.trim().toUpperCase()
    if (!c) return false
    try {
      const raw = localStorage.getItem(dataKey(c))
      if (raw) {
        const parsed = JSON.parse(raw)
        dispatch({ type: 'LOAD_PROFILE', payload: { code: c, state: migrateParsedState(parsed) } })
        return true
      }
      // No data for this code: still switch to it with empty state (new device / new profile)
      dispatch({ type: 'CREATE_PROFILE', payload: { code: c } })
      return true
    } catch (_) {
      return false
    }
  }, [])
  const clearProfile = useCallback(() => {
    dispatch({ type: 'CLEAR_PROFILE' })
    try {
      localStorage.removeItem(STORAGE_KEY_CURRENT)
    } catch (_) {}
  }, [])

  /** Export all data for the current profile as a JSON-serializable object (for backup / migrate to another device). */
  const exportProfileData = useCallback(() => {
    if (!state.profileCode) return null
    return {
      version: EXPORT_VERSION,
      profileCode: state.profileCode,
      exportedAt: new Date().toISOString(),
      // The AI key stays on this device: export files get shared and backed up in places a key should not go.
      data: omitAiKey(buildPersistPayload(state)),
    }
  }, [state])

  /**
   * Import from a previously exported JSON object. Validates format, migrates data, then switches to that profile.
   * Returns { ok: true } or { ok: false, error: string }.
   */
  const importProfileData = useCallback((parsed) => {
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid file: not an object.' }
    }
    if (parsed.version !== EXPORT_VERSION) {
      return { ok: false, error: `Unsupported export version (got ${parsed.version}, expected ${EXPORT_VERSION}).` }
    }
    const code = parsed.profileCode
    if (!code || typeof code !== 'string' || !code.trim()) {
      return { ok: false, error: 'Invalid file: missing profile code.' }
    }
    const data = parsed.data
    if (!data || typeof data !== 'object') {
      return { ok: false, error: 'Invalid file: missing data.' }
    }
    try {
      const migrated = migrateParsedState(data)
      // Exports no longer carry the AI key, so keep the one already on this device unless the file has one.
      if (!migrated.aiApiKey && state.aiApiKey) migrated.aiApiKey = state.aiApiKey
      dispatch({
        type: 'REHYDRATE',
        payload: { ...migrated, profileCode: code.trim().toUpperCase() },
      })
      return { ok: true }
    } catch (e) {
      return { ok: false, error: e?.message || 'Failed to import data.' }
    }
  }, [state.aiApiKey])
  const setAiInsights = useCallback((insights) => {
    dispatch({ type: 'SET_AI_INSIGHTS', payload: insights })
  }, [])
  const setExerciseSuggestion = useCallback((text) => {
    dispatch({ type: 'SET_EXERCISE_SUGGESTION', payload: text })
  }, [])
  const setExerciseLibrary = useCallback((library) => {
    dispatch({ type: 'SET_EXERCISE_LIBRARY', payload: library })
  }, [])
  const setLastWorkoutResult = useCallback((result) => {
    dispatch({ type: 'SET_LAST_WORKOUT_RESULT', payload: result })
  }, [])
  const setBodyCheckIn = useCallback((date, regions) => {
    dispatch({ type: 'SET_BODY_CHECK_IN', payload: { date, regions } })
  }, [])
  const setPersonalDetails = useCallback((payload) => {
    dispatch({ type: 'SET_PERSONAL_DETAILS', payload })
  }, [])
  const setClotCheck = useCallback((date, answer) => {
    dispatch({ type: 'SET_CLOT_CHECK', payload: { date, answer } })
  }, [])
  const setMoveClearance = useCallback((groupId, record) => {
    dispatch({ type: 'SET_MOVE_CLEARANCE', payload: { groupId, record } })
  }, [])
  const setDayGut = useCallback((date, gut) => {
    dispatch({ type: 'SET_DAY_GUT', payload: { date, gut } })
  }, [])
  const setEntryTags = useCallback((date, index, tags) => {
    dispatch({ type: 'SET_ENTRY_TAGS', payload: { date, index, tags } })
  }, [])
  const addMove = useCallback((date, move) => {
    dispatch({ type: 'ADD_MOVE', payload: { date, move } })
  }, [])
  const removeMove = useCallback((date, index) => {
    dispatch({ type: 'REMOVE_MOVE', payload: { date, index } })
  }, [])
  const setRestDay = useCallback((date, rest) => {
    dispatch({ type: 'SET_REST_DAY', payload: { date, rest } })
  }, [])
  const setWeeklyCheckIn = useCallback((entry) => {
    dispatch({ type: 'SET_WEEKLY_CHECK_IN', payload: entry })
  }, [])
  const upsertWeight = useCallback((date, value, phase) => {
    dispatch({ type: 'UPSERT_WEIGHT', date, value, phase })
  }, [])

  const value = {
    ...state,
    /** Backward compat / views: Log 1 table data */
    weight: state.log1WeightCampaign,
    /** Backward compat / views: Log 2 table data */
    measurements: state.log2MeasurementDelta,
    addWeight,
    addMeasurement,
    updateWeight,
    deleteWeight,
    updateMeasurement,
    deleteMeasurement,
    setGoals,
    logExercise,
    updateExerciseLog,
    addNutritionEntry,
    setDayHydration,
    setNutritionTargets,
    addNutritionFavourite,
    removeNutritionFavourite,
    addMealCombo,
    removeMealCombo,
    setAiApiKey,
    setAiProvider,
    setAiInsights,
    setExerciseSuggestion,
    setExerciseLibrary,
    setLastWorkoutResult,
    setBodyCheckIn,
    setPersonalDetails,
    setClotCheck,
    setMoveClearance,
    setDayGut,
    setEntryTags,
    addMove,
    removeMove,
    setRestDay,
    setWeeklyCheckIn,
    upsertWeight,
    createProfile,
    loadProfile,
    clearProfile,
    exportProfileData,
    importProfileData,
  }

  return <HealthContext.Provider value={value}>{children}</HealthContext.Provider>
}

export function useHealth() {
  const ctx = useContext(HealthContext)
  if (!ctx) throw new Error('useHealth must be used within HealthProvider')
  return ctx
}
