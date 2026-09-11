function HistoryView({ history, stats }) {
  return (
    <main className="single-view">
      <section className="panel history-panel">
        <div className="panel-header compact">
          <h2>History and Statistics</h2>
        </div>

        <div className="history-summary-strip">
          <span>{stats.totalLotteries} draws archived</span>
          <span>{stats.prizesAwarded} total prizes awarded</span>
        </div>

        <div className="stats-grid polished">
          <article>
            <small>Total lotteries</small>
            <strong>{stats.totalLotteries}</strong>
          </article>
          <article>
            <small>Prizes awarded</small>
            <strong>{stats.prizesAwarded}</strong>
          </article>
          <article>
            <small>Avg prizes per draw</small>
            <strong>{stats.averagePrizes}</strong>
          </article>
          <article>
            <small>Most frequent winner</small>
            <strong>{stats.mostFrequentWinner}</strong>
          </article>
        </div>

        <div className="history-block-header">
          <h3>Historic lotteries</h3>
        </div>

        {history.length === 0 ? (
          <p className="empty-history">No past draws saved yet.</p>
        ) : (
          <div className="history-list refined">
            {history.map((lottery) => (
              <article key={lottery.id} className="history-item refined">
                <header>
                  <div>
                    <strong>{new Date(lottery.createdAt).toLocaleDateString()}</strong>
                    <span>{new Date(lottery.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                  <div className="history-meta">
                    <span>{lottery.prizeCount} prizes</span>
                    <span>Cap {lottery.winCap}</span>
                    <span>{lottery.totalTickets} tickets</span>
                  </div>
                </header>
                <ol className="history-winner-cloud">
                  {lottery.winners.length === 0 ? (
                    <li>No winners recorded.</li>
                  ) : (
                    lottery.winners.map((winner) => (
                      <li
                        key={`${lottery.id}-${winner.prize}`}
                        className="history-winner-node"
                        title={`Ticket #${winner.ticketNumber}`}
                      >
                        <span className="history-winner-rank">#{winner.prize}</span>
                        <strong className="history-winner-name">{winner.participantName}</strong>
                      </li>
                    ))
                  )}
                </ol>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default HistoryView
