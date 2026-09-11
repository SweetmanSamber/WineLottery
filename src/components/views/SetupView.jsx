function SetupView({
  addParticipant,
  drawState,
  hasDuplicateParticipantNames,
  lotteryConfig,
  participantNameRefs,
  participants,
  removeParticipant,
  resetToSetup,
  startLotterySession,
  totalTickets,
  updateConfig,
  updateParticipant,
  validConfig,
}) {
  const readinessLabel = validConfig ? 'Ready to start' : 'Finish setup'
  const activeParticipantCount = participants.filter((participant) => participant.name.trim()).length

  return (
    <main className="single-view">
      <section className="panel config-panel setup-panel">
        <section className="setup-section">
          <div className="section-head">
            <div>
              <h3>Lottery format</h3>
            </div>
            <span className="section-head-badge">{readinessLabel}</span>
          </div>

          <div className="config-grid refined-grid">
            <label className="setup-card-input">
              <span>Available prizes</span>
              <div className="setup-input-shell">
                <input
                  type="number"
                  min="1"
                  value={lotteryConfig.prizeCount}
                  onChange={(event) => updateConfig('prizeCount', event.target.value)}
                />
              </div>
            </label>

            <label className="setup-card-input">
              <span>Max wins per participant</span>
              <div className="setup-input-shell">
                <input
                  type="number"
                  min="1"
                  value={lotteryConfig.winCap}
                  onChange={(event) => updateConfig('winCap', event.target.value)}
                />
              </div>
            </label>
          </div>
        </section>

        <div className="setup-flow-divider" aria-hidden="true">
          <span className="setup-flow-line" />
        </div>

        <section className="setup-section setup-participants-section">
          <div className="section-head setup-participants-head">
            <div>
              <h3>Participants</h3>
            </div>
            <button className="ghost-button setup-add-participant" type="button" onClick={addParticipant}>
              + Add participant
            </button>
          </div>
          {hasDuplicateParticipantNames && (
            <p className="setup-warning">Participant names must be unique before starting the lottery.</p>
          )}

          <div className="participant-list compact-list">
            {participants.map((participant, index) => (
              <div key={participant.id} className="participant-card">
                <div className="participant-fields">
                  <span className="participant-index">{String(index + 1).padStart(2, '0')}</span>
                  <label className="participant-field name-field">
                    <span>Name</span>
                    <input
                      type="text"
                      value={participant.name}
                      placeholder="Participant name"
                      ref={(element) => {
                        if (element) {
                          participantNameRefs.current[participant.id] = element
                        }
                      }}
                      onChange={(event) => updateParticipant(participant.id, 'name', event.target.value)}
                    />
                  </label>

                  <label className="participant-field ticket-field">
                    <span>Tickets</span>
                    <input
                      type="number"
                      min="1"
                      value={participant.tickets}
                      onChange={(event) => updateParticipant(participant.id, 'tickets', event.target.value)}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  className="remove-button participant-card-remove-button"
                  onClick={() => removeParticipant(participant.id)}
                  aria-label={`Remove ${participant.name || 'participant'}`}
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </section>

        <div className="setup-footer-bar">
          <div className="setup-footer-copy">
            <span>{activeParticipantCount} participant{activeParticipantCount === 1 ? '' : 's'} ready</span>
            <small>{totalTickets} tickets in play</small>
          </div>
        </div>

        <button
          className="primary-button setup-start-button"
          type="button"
          onClick={startLotterySession}
          disabled={!validConfig || drawState.isRunning}
        >
          Start lottery session
        </button>
      </section>
    </main>
  )
}

export default SetupView
