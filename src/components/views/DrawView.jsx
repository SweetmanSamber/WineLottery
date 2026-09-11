function DrawView({
  drawNextWinner,
  drawState,
  expectedChances,
  isPresentationMode,
  setIsPresentationMode,
  winnerSignature,
}) {
  return (
    <main className={isPresentationMode ? 'dashboard draw-focused presentation' : 'dashboard draw-focused'}>
      {!isPresentationMode && (
        <aside className="panel participants-draw-panel">
          <div className="panel-header compact">
            <div className="participants-title">
              <h2>TICKET POOL</h2>
              <span
                className="ticket-badge subtle"
                aria-label={`Participants ${drawState.sessionParticipants.length}`}
                title={`Participants: ${drawState.sessionParticipants.length}`}
              >
                <span className="participant-badge-icon" aria-hidden="true">👤</span>
                {drawState.sessionParticipants.length}
              </span>
              <span
                className="ticket-badge subtle"
                aria-label={`Tickets ${drawState.totalTickets}`}
                title={`Tickets in pool: ${drawState.totalTickets}`}
              >
                <span className="ticket-badge-icon" aria-hidden="true">🎟</span>
                {drawState.totalTickets}
              </span>
            </div>
          </div>

          {drawState.sessionParticipants.length === 0 ? (
            <p className="empty-state">Start a lottery session to map ticket ranges.</p>
          ) : (
            <ul className="draw-participant-list">
              {drawState.sessionParticipants.map((participant) => {
                const wins = drawState.participantWins[participant.id] || 0
                const capped = drawState.cap > 0 && wins >= drawState.cap
                return (
                  <li
                    key={participant.id}
                    className={capped ? 'draw-participant-row capped' : 'draw-participant-row'}
                  >
                    <div>
                      <strong>{participant.name}</strong>
                      <small>
                        Tickets #{participant.start}-{participant.end}
                      </small>
                    </div>
                    <div className="participant-state">
                      <span>
                        {wins}/{drawState.cap || '-'} wins
                      </span>
                      <em>
                        {drawState.phase === 'finished'
                          ? 'Better luck next time!'
                          : `Expected win chance: ${
                              expectedChances.totalEligible
                                ? `${(((expectedChances.byParticipant[participant.id] || 0) / expectedChances.totalEligible) * 100).toFixed(1)}%`
                                : '0.0%'
                            }`}
                      </em>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </aside>
      )}

      <section className="panel draw-panel">
        <div className="panel-header compact">
          <div className="draw-header-actions">
            <button
              className="secondary-button presentation-button"
              type="button"
              onClick={() => setIsPresentationMode((previous) => !previous)}
            >
              {isPresentationMode ? 'Standard mode' : 'Presentation mode'}
            </button>
            {drawState.phase === 'finished' && <span className="status-pill">Finished</span>}
          </div>
        </div>

        <div className="draw-stage">
          <div className={drawState.isSpinning ? 'wheel-frame spinning' : 'wheel-frame'}>
            <div
              className="lottery-wheel"
              style={{ transform: `rotate(${drawState.rotation}deg)` }}
            >
              <div className="wheel-center" />
              <div className="wheel-segment wheel-segment-1" />
              <div className="wheel-segment wheel-segment-2" />
              <div className="wheel-segment wheel-segment-3" />
              <div className="wheel-segment wheel-segment-4" />
              <div className="wheel-segment wheel-segment-5" />
              <div className="wheel-segment wheel-segment-6" />
            </div>
            {drawState.phase !== 'finished' && (
              <button
                className="wheel-draw-button"
                type="button"
                onClick={drawNextWinner}
                disabled={drawState.phase !== 'active' || drawState.isSpinning}
              >
                {drawState.isSpinning ? 'Spinning...' : 'Draw'}
              </button>
            )}
            <div className="wheel-pointer" aria-hidden="true" />
          </div>

          {!isPresentationMode && (
            <div className={drawState.currentWinner ? 'presentation-winner-chip standard-winner-chip' : 'presentation-winner-chip standard-winner-chip idle'}>
              {drawState.currentWinner ? (
                <div key={winnerSignature} className="winner-reveal">
                  <strong>{drawState.currentWinner.participantName}</strong>
                  <span>Ticket #{drawState.currentWinner.ticketNumber}</span>
                </div>
              ) : (
                <div className="winner-reveal">
                  <strong>Awaiting winner</strong>
                  <span>Spin the wheel to reveal</span>
                </div>
              )}
            </div>
          )}

          {isPresentationMode && (
            <div className={drawState.currentWinner ? 'presentation-winner-chip' : 'presentation-winner-chip empty'}>
              {drawState.currentWinner ? (
                <div key={winnerSignature} className="presentation-winner-reveal">
                  <strong>{drawState.currentWinner.participantName}</strong>
                  <span>Ticket #{drawState.currentWinner.ticketNumber}</span>
                </div>
              ) : (
                <>
                  <strong aria-hidden="true">Placeholder</strong>
                  <span aria-hidden="true">Placeholder</span>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {!isPresentationMode && (
        <aside className="panel sidebar-panel">
          <div className="panel-header compact">
            <h2>Announced winners</h2>
          </div>

          <ul className="winner-list">
            {drawState.winners.length === 0 ? (
              <li className="empty-state">No winners announced yet.</li>
            ) : (
              drawState.winners.map((winner, index) => (
                <li
                  key={`${winner.participantName}-${winner.prize}-${winner.ticketNumber}`}
                  className={index === drawState.winners.length - 1 ? 'winner-card latest' : 'winner-card'}
                  style={{ animationDelay: `${index * 90}ms` }}
                >
                  <span className="prize-number">#{winner.prize}</span>
                  <div>
                    <strong>{winner.participantName}</strong>
                    <small>Ticket #{winner.ticketNumber}</small>
                  </div>
                </li>
              ))
            )}
          </ul>
        </aside>
      )}
    </main>
  )
}

export default DrawView
