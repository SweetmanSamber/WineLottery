import { STEPS_PER_TICKET } from '../../constants/lottery'

function FactsView({ activeTicketCount, funFacts }) {
  return (
    <main className="single-view">
      <section className="panel facts-panel">
        <div className="panel-header compact">
          <h2>Stair Ticket Fun Facts</h2>
        </div>

        <div className="facts-hero">
          <p className="facts-intro">
            Each ticket equals one stair mission: {STEPS_PER_TICKET} steps at about 18 cm height per step.
          </p>
          <strong>
            {activeTicketCount.toLocaleString()} tickets tracked for this lottery
          </strong>
        </div>

        <div className="facts-grid">
          {funFacts.map((fact) => (
            <article key={fact.id} className={`fact-card fact-theme-${fact.visual}`}>
              <div className="fact-top">
                <div className="fact-visual" aria-hidden="true">
                  <span>{fact.icon}</span>
                </div>
                <div className="fact-copy">
                  <small>{fact.label}</small>
                  <strong>{fact.value}</strong>
                </div>
              </div>
              {typeof fact.meter === 'number' && (
                <div className="fact-meter" role="presentation" aria-hidden="true">
                  <span style={{ width: `${fact.meter}%` }} />
                </div>
              )}
              {fact.note && <p>{fact.note}</p>}
            </article>
          ))}
        </div>
      </section>
    </main>
  )
}

export default FactsView
