import {
  BURJ_KHALIFA_METERS,
  EIFFEL_TOWER_METERS,
  EVEREST_HEIGHT_METERS,
  GALDHOPIGGEN_METERS,
  MARATHON_METERS,
  STATUE_OF_LIBERTY_METERS,
  STEP_HEIGHT_METERS,
  STEPS_PER_TICKET,
} from '../constants/lottery'

export const getClimbedMeters = (ticketCount) => ticketCount * STEPS_PER_TICKET * STEP_HEIGHT_METERS

export const getLotteryStats = (history) => {
  if (!history.length) {
    return {
      totalLotteries: 0,
      prizesAwarded: 0,
      averagePrizes: 0,
      mostFrequentWinner: 'N/A',
    }
  }

  const totalLotteries = history.length
  const prizesAwarded = history.reduce((sum, lottery) => sum + lottery.winners.length, 0)
  const winnerCounts = {}

  history.forEach((lottery) => {
    lottery.winners.forEach((winner) => {
      winnerCounts[winner.participantName] = (winnerCounts[winner.participantName] || 0) + 1
    })
  })

  const rankedWinners = Object.entries(winnerCounts).sort((a, b) => b[1] - a[1])

  return {
    totalLotteries,
    prizesAwarded,
    averagePrizes: (prizesAwarded / totalLotteries).toFixed(1),
    mostFrequentWinner: rankedWinners[0] ? `${rankedWinners[0][0]} (${rankedWinners[0][1]})` : 'N/A',
  }
}

export const getExpectedChances = (drawState) => {
  const eligibleTickets = drawState.remainingPool.filter((ticket) => {
    const wins = drawState.participantWins[ticket.participantId] || 0
    return wins < drawState.cap
  })

  const totalEligible = eligibleTickets.length
  const ticketCounts = {}

  eligibleTickets.forEach((ticket) => {
    ticketCounts[ticket.participantId] = (ticketCounts[ticket.participantId] || 0) + 1
  })

  return {
    totalEligible,
    byParticipant: ticketCounts,
  }
}

export const getFunFacts = (activeTicketCount) => {
  if (!activeTicketCount) {
    return []
  }

  const climbedMeters = getClimbedMeters(activeTicketCount)
  const totalSteps = activeTicketCount * STEPS_PER_TICKET
  const everestProgress = (climbedMeters / EVEREST_HEIGHT_METERS) * 100
  const galdhopiggenProgress = (climbedMeters / GALDHOPIGGEN_METERS) * 100
  const burjEquivalent = climbedMeters / BURJ_KHALIFA_METERS
  const eiffelEquivalent = climbedMeters / EIFFEL_TOWER_METERS
  const libertyEquivalent = climbedMeters / STATUE_OF_LIBERTY_METERS
  const marathonEquivalent = climbedMeters / MARATHON_METERS
  const caloriesEstimate = totalSteps * 0.04

  return [
    {
      id: 'steps',
      label: 'Total amount of steps',
      value: `${totalSteps.toLocaleString()} steps`,
      visual: 'stairs',
      icon: '👣',
    },
    {
      id: 'vertical',
      label: 'Vertical climbing',
      value: `${climbedMeters.toFixed(0)} meters`,
      note: `${(climbedMeters / 1000).toFixed(2)} km of total vertical gain`,
      visual: 'climb',
      icon: '⛰',
    },
    {
      id: 'kcal',
      label: 'Estimated kcal burn',
      value: `${caloriesEstimate.toFixed(0)} kcal`,
      note: 'Approximation based on stair climbing effort',
      visual: 'energy',
      icon: '🔥',
    },
    {
      id: 'everest',
      label: 'Mount Everest progress',
      value: `${everestProgress.toFixed(1)}%`,
      meter: Math.min(100, everestProgress),
      note: `${(EVEREST_HEIGHT_METERS - climbedMeters > 0 ? EVEREST_HEIGHT_METERS - climbedMeters : 0).toFixed(0)} m to summit`,
      visual: 'everest',
      icon: '🏔',
    },
    {
      id: 'galdhopiggen',
      label: 'Galdhopiggen comparison',
      value: `${galdhopiggenProgress.toFixed(1)}%`,
      meter: Math.min(100, galdhopiggenProgress),
      note: `${GALDHOPIGGEN_METERS} m (Norway's tallest mountain)`,
      visual: 'galdhopiggen',
      icon: '🇳🇴',
    },
    {
      id: 'burj',
      label: 'Burj Khalifa equivalent',
      value: `${burjEquivalent.toFixed(2)}x`,
      note: `World's tallest skyscraper: ${BURJ_KHALIFA_METERS} m`,
      visual: 'burj',
      icon: '🏙',
    },
    {
      id: 'eiffel',
      label: 'Eiffel Tower equivalent',
      value: `${eiffelEquivalent.toFixed(2)}x`,
      note: `Enough to climb it ${eiffelEquivalent.toFixed(2)} times`,
      visual: 'eiffel',
      icon: '🗼',
    },
    {
      id: 'liberty',
      label: 'Statue of Liberty equivalent',
      value: `${libertyEquivalent.toFixed(2)}x`,
      note: `${STATUE_OF_LIBERTY_METERS} m including pedestal`,
      visual: 'liberty',
      icon: '🗽',
    },
    {
      id: 'marathon',
      label: 'Vertical marathon equivalent',
      value: `${marathonEquivalent.toFixed(2)}x`,
      note: `Compared with ${MARATHON_METERS.toLocaleString()} m`,
      visual: 'marathon',
      icon: '🏃',
    },
  ]
}
