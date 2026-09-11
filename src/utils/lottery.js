export const makeId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`

export const getTicketTotal = (participants) =>
  participants.reduce((sum, participant) => sum + Math.max(0, Number(participant.tickets) || 0), 0)

export const buildPool = (participants) => {
  const pool = []

  participants.forEach((participant) => {
    for (let index = 0; index < Math.max(0, Number(participant.tickets) || 0); index += 1) {
      pool.push({
        id: `${participant.id}-ticket-${index + 1}`,
        participantId: participant.id,
        participantName: participant.name,
        ticketNumber: pool.length + 1,
      })
    }
  })

  return pool
}

export const buildParticipantTicketRanges = (participants) => {
  let currentTicket = 1

  return participants
    .filter((participant) => participant.name.trim() && Number(participant.tickets) > 0)
    .map((participant) => {
      const ticketCount = Math.max(0, Number(participant.tickets) || 0)
      const range = {
        id: participant.id,
        name: participant.name.trim(),
        tickets: ticketCount,
        start: currentTicket,
        end: currentTicket + ticketCount - 1,
      }

      currentTicket += ticketCount
      return range
    })
}

export const wait = (duration) => new Promise((resolve) => setTimeout(resolve, duration))
