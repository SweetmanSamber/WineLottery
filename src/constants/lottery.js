export const STORAGE_KEY = 'wine-lottery-config-v1'
export const HISTORY_KEY = 'wine-lottery-history-v1'

export const VIEWS = {
  SETUP: 'setup',
  DRAW: 'draw',
  FACTS: 'facts',
  HISTORY: 'history',
}

export const STEP_HEIGHT_METERS = 0.18
export const STEPS_PER_TICKET = 80
export const EVEREST_HEIGHT_METERS = 8848.86
export const GALDHOPIGGEN_METERS = 2469
export const BURJ_KHALIFA_METERS = 828
export const EIFFEL_TOWER_METERS = 330
export const MARATHON_METERS = 42195
export const STATUE_OF_LIBERTY_METERS = 93

export const defaultConfig = {
  prizeCount: 5,
  winCap: 2,
  participants: [
    { id: 'p-1', name: 'Marta', tickets: 14 },
    { id: 'p-2', name: 'Jonas', tickets: 11 },
    { id: 'p-3', name: 'Helene', tickets: 9 },
    { id: 'p-4', name: 'Luca', tickets: 7 },
  ],
}

export const createInitialDrawState = () => ({
  phase: 'idle',
  winners: [],
  currentWinner: null,
  remainingPool: [],
  totalTickets: 0,
  participantWins: {},
  sessionParticipants: [],
  drawIndex: 1,
  maxPrizes: 0,
  cap: 0,
  isRunning: false,
  isSpinning: false,
  finalised: false,
  rotation: 0,
})
