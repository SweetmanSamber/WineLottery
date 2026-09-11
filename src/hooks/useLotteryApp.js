import { useEffect, useMemo, useRef, useState } from 'react'
import {
  HISTORY_KEY,
  STORAGE_KEY,
  VIEWS,
  createInitialDrawState,
  defaultConfig,
} from '../constants/lottery'
import { buildParticipantTicketRanges, buildPool, getTicketTotal, makeId, wait } from '../utils/lottery'
import { readStorage } from '../utils/storage'
import { getExpectedChances, getFunFacts, getLotteryStats } from '../utils/stats'

const getInitialConfig = () => readStorage(STORAGE_KEY, defaultConfig)

export const useLotteryApp = () => {
  const [activeView, setActiveView] = useState(VIEWS.SETUP)
  const [isPresentationMode, setIsPresentationMode] = useState(false)
  const [isLotteryActivated, setIsLotteryActivated] = useState(false)
  const [lotteryConfig, setLotteryConfig] = useState(getInitialConfig)
  const [participants, setParticipants] = useState(() => getInitialConfig().participants || defaultConfig.participants)
  const [history, setHistory] = useState(() => readStorage(HISTORY_KEY, []))
  const [focusParticipantId, setFocusParticipantId] = useState(null)
  const participantNameRefs = useRef({})

  const [drawState, setDrawState] = useState(createInitialDrawState)

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        setIsPresentationMode(false)
      }
    }

    document.addEventListener('fullscreenchange', onFullscreenChange)

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange)
    }
  }, [])

  useEffect(() => {
    const runFullscreen = async () => {
      if (activeView !== VIEWS.DRAW || !isPresentationMode) {
        if (document.fullscreenElement) {
          try {
            await document.exitFullscreen()
          } catch {
            // Ignore if exit fails due to browser restrictions.
          }
        }
        return
      }

      if (!document.fullscreenElement) {
        try {
          await document.documentElement.requestFullscreen()
        } catch {
          setIsPresentationMode(false)
        }
      }
    }

    runFullscreen()
  }, [activeView, isPresentationMode])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        prizeCount: lotteryConfig.prizeCount,
        winCap: lotteryConfig.winCap,
        participants,
      }),
    )
  }, [lotteryConfig.prizeCount, lotteryConfig.winCap, participants])

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(history))
  }, [history])

  useEffect(() => {
    if (!focusParticipantId) {
      return
    }

    const input = participantNameRefs.current[focusParticipantId]
    if (input) {
      input.focus()
      input.select()
      setFocusParticipantId(null)
    }
  }, [participants, focusParticipantId])

  const totalTickets = useMemo(() => getTicketTotal(participants), [participants])

  const hasDuplicateParticipantNames = useMemo(() => {
    const names = participants
      .map((participant) => participant.name.trim().toLowerCase())
      .filter(Boolean)

    return new Set(names).size !== names.length
  }, [participants])

  const validConfig =
    participants.filter((participant) => participant.name.trim()).length > 0 &&
    totalTickets > 0 &&
    Number(lotteryConfig.prizeCount) > 0 &&
    Number(lotteryConfig.winCap) > 0 &&
    !hasDuplicateParticipantNames

  const updateConfig = (field, value) => {
    setLotteryConfig((previous) => ({
      ...previous,
      [field]: field === 'prizeCount' || field === 'winCap' ? Math.max(1, Number(value) || 1) : value,
    }))
  }

  const updateParticipant = (id, field, value) => {
    setParticipants((previous) =>
      previous.map((participant) => {
        if (participant.id !== id) {
          return participant
        }

        return {
          ...participant,
          [field]: field === 'name' ? value : Math.max(0, Number(value) || 0),
        }
      }),
    )
  }

  const addParticipant = () => {
    const id = makeId()
    setParticipants((previous) => [{ id, name: '', tickets: 1 }, ...previous])
    setFocusParticipantId(id)
  }

  const removeParticipant = (id) => {
    setParticipants((previous) => {
      if (previous.length <= 1) {
        return previous
      }

      return previous.filter((participant) => participant.id !== id)
    })
  }

  const resetToSetup = () => {
    setActiveView(VIEWS.SETUP)
    setIsPresentationMode(false)
    setIsLotteryActivated(false)
    setDrawState(createInitialDrawState())
  }

  const startLotterySession = () => {
    if (!validConfig) {
      return
    }

    const prizeCount = Number(lotteryConfig.prizeCount)
    const cap = Number(lotteryConfig.winCap)
    const activeParticipants = participants.filter((participant) => participant.name.trim())
    const basePool = buildPool(activeParticipants)
    const sessionParticipants = buildParticipantTicketRanges(activeParticipants)

    setDrawState({
      phase: 'active',
      winners: [],
      currentWinner: null,
      remainingPool: [...basePool],
      totalTickets: basePool.length,
      participantWins: {},
      sessionParticipants,
      drawIndex: 1,
      maxPrizes: prizeCount,
      cap,
      isRunning: true,
      isSpinning: false,
      finalised: false,
      rotation: 0,
    })

    setIsLotteryActivated(true)
    setActiveView(VIEWS.DRAW)
  }

  const completeLottery = (stateSnapshot) => {
    const finishedRun = {
      id: makeId(),
      createdAt: new Date().toISOString(),
      prizeCount: stateSnapshot.maxPrizes,
      winCap: stateSnapshot.cap,
      winners: stateSnapshot.winners,
      totalParticipants: participants.filter((participant) => participant.name.trim()).length,
      totalTickets: stateSnapshot.totalTickets,
    }

    setHistory((previous) => [finishedRun, ...previous].slice(0, 12))
    setDrawState((previous) => ({
      ...previous,
      phase: 'finished',
      isRunning: false,
      isSpinning: false,
      finalised: true,
    }))
  }

  const drawNextWinner = async () => {
    if (drawState.phase !== 'active' || drawState.isSpinning || drawState.finalised) {
      return
    }

    if (drawState.drawIndex > drawState.maxPrizes) {
      completeLottery(drawState)
      return
    }

    const eligibleTickets = drawState.remainingPool.filter((ticket) => {
      const wins = drawState.participantWins[ticket.participantId] || 0
      return wins < drawState.cap
    })

    if (!eligibleTickets.length) {
      completeLottery(drawState)
      return
    }

    const winningTicket = eligibleTickets[Math.floor(Math.random() * eligibleTickets.length)]
    const nextRotation = drawState.rotation + 2200 + Math.random() * 1500

    setDrawState((previous) => ({
      ...previous,
      isSpinning: true,
      currentWinner: null,
      rotation: nextRotation,
    }))

    await wait(4700)

    const updatedWins = {
      ...drawState.participantWins,
      [winningTicket.participantId]: (drawState.participantWins[winningTicket.participantId] || 0) + 1,
    }

    const winner = {
      prize: drawState.drawIndex,
      participantName: winningTicket.participantName,
      ticketNumber: winningTicket.ticketNumber,
    }

    const winnerList = [...drawState.winners, winner]
    const nextPool = drawState.remainingPool.filter((ticket) => {
      if (ticket.id === winningTicket.id) {
        return false
      }

      const wins = updatedWins[ticket.participantId] || 0
      return wins < drawState.cap
    })

    const finished = winnerList.length >= drawState.maxPrizes || nextPool.length === 0

    const nextState = {
      ...drawState,
      winners: winnerList,
      currentWinner: winner,
      remainingPool: nextPool,
      participantWins: updatedWins,
      drawIndex: drawState.drawIndex + 1,
      isSpinning: false,
      isRunning: !finished,
      finalised: finished,
      phase: finished ? 'finished' : 'active',
      rotation: nextRotation,
    }

    setDrawState(nextState)

    if (finished) {
      completeLottery(nextState)
    }
  }

  const stats = useMemo(() => getLotteryStats(history), [history])
  const expectedChances = useMemo(() => getExpectedChances(drawState), [drawState])

  const activeTicketCount = drawState.totalTickets || totalTickets
  const funFacts = useMemo(() => getFunFacts(activeTicketCount), [activeTicketCount])

  const canOpenLiveViews = isLotteryActivated
  const isPresentationActive = activeView === VIEWS.DRAW && isPresentationMode
  const winnerSignature = drawState.currentWinner
    ? `${drawState.currentWinner.participantName}-${drawState.currentWinner.ticketNumber}-${drawState.currentWinner.prize}`
    : 'none'

  const openView = (view) => {
    const isLockedView = view === VIEWS.DRAW || view === VIEWS.FACTS
    if (isLockedView && !canOpenLiveViews) {
      return
    }

    setActiveView(view)
  }

  return {
    activeView,
    canOpenLiveViews,
    drawNextWinner,
    drawState,
    expectedChances,
    funFacts,
    hasDuplicateParticipantNames,
    history,
    isLotteryActivated,
    isPresentationActive,
    isPresentationMode,
    lotteryConfig,
    openView,
    participantNameRefs,
    participants,
    resetToSetup,
    setIsPresentationMode,
    startLotterySession,
    stats,
    totalTickets,
    updateConfig,
    updateParticipant,
    validConfig,
    winnerSignature,
    addParticipant,
    removeParticipant,
  }
}
