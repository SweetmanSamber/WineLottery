import { useEffect, useState } from 'react'
import './App.css'
import logo from './assets/WineLotteryLogoTransp.png'
import TopBar from './components/TopBar'
import DrawView from './components/views/DrawView'
import FactsView from './components/views/FactsView'
import HistoryView from './components/views/HistoryView'
import SetupView from './components/views/SetupView'
import { VIEWS } from './constants/lottery'
import { useLotteryApp } from './hooks/useLotteryApp'

function App() {
  const [introPhase, setIntroPhase] = useState('visible')
  const {
    activeView,
    addParticipant,
    canOpenLiveViews,
    drawNextWinner,
    drawState,
    expectedChances,
    funFacts,
    hasDuplicateParticipantNames,
    history,
    isPresentationActive,
    isPresentationMode,
    lotteryConfig,
    openView,
    participantNameRefs,
    participants,
    removeParticipant,
    resetToSetup,
    setIsPresentationMode,
    startLotterySession,
    stats,
    totalTickets,
    updateConfig,
    updateParticipant,
    validConfig,
    winnerSignature,
  } = useLotteryApp()

  const activeTicketCount = drawState.totalTickets || totalTickets

  useEffect(() => {
    const fadeIntroTimer = window.setTimeout(() => {
      setIntroPhase('fading')
    }, 2800)

    const hideIntroTimer = window.setTimeout(() => {
      setIntroPhase('hidden')
    }, 3500)

    return () => {
      window.clearTimeout(fadeIntroTimer)
      window.clearTimeout(hideIntroTimer)
    }
  }, [])

  const showIntro = introPhase !== 'hidden'

  return (
    <div className={isPresentationActive ? 'app-shell presentation' : 'app-shell'}>
      {showIntro && (
        <div className={`intro-splash ${introPhase === 'fading' ? 'is-fading' : ''}`} aria-label="Wine Lottery intro">
          <img className="intro-splash-logo" src={logo} alt="Wine Lottery" />
        </div>
      )}

      {!showIntro && !isPresentationActive && (
        <TopBar activeView={activeView} canOpenLiveViews={canOpenLiveViews} onOpenView={openView} />
      )}

      {!showIntro && activeView === VIEWS.SETUP && (
        <SetupView
          addParticipant={addParticipant}
          drawState={drawState}
          hasDuplicateParticipantNames={hasDuplicateParticipantNames}
          lotteryConfig={lotteryConfig}
          participantNameRefs={participantNameRefs}
          participants={participants}
          removeParticipant={removeParticipant}
          resetToSetup={resetToSetup}
          startLotterySession={startLotterySession}
          totalTickets={totalTickets}
          updateConfig={updateConfig}
          updateParticipant={updateParticipant}
          validConfig={validConfig}
        />
      )}

      {!showIntro && activeView === VIEWS.DRAW && (
        <DrawView
          drawNextWinner={drawNextWinner}
          drawState={drawState}
          expectedChances={expectedChances}
          isPresentationMode={isPresentationMode}
          setIsPresentationMode={setIsPresentationMode}
          winnerSignature={winnerSignature}
        />
      )}

      {!showIntro && activeView === VIEWS.FACTS && (
        <FactsView activeTicketCount={activeTicketCount} funFacts={funFacts} />
      )}

      {!showIntro && activeView === VIEWS.HISTORY && <HistoryView history={history} stats={stats} />}
    </div>
  )
}

export default App
