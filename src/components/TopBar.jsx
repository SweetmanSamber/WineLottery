import { VIEWS } from '../constants/lottery'

const viewItems = [
  {
    view: VIEWS.SETUP,
    title: 'Setup',
  },
  {
    view: VIEWS.DRAW,
    title: 'Draw',
  },
  {
    view: VIEWS.FACTS,
    title: 'Fun facts',
  },
  {
    view: VIEWS.HISTORY,
    title: 'History & stats',
  },
]

function TopBar({ activeView, canOpenLiveViews, onOpenView }) {
  const handleOpenView = (view) => {
    onOpenView(view)
  }

  return (
    <header className="topbar">
      <div className="topbar-side" aria-hidden="true" />

      <nav className="nav-dock" aria-label="Main views">
        {viewItems.map((item) => {
          const isActive = activeView === item.view
          const isDisabled = item.view !== VIEWS.SETUP && !canOpenLiveViews

          return (
            <button
              key={item.view}
              type="button"
              className={isActive ? 'dock-button active' : 'dock-button'}
              onClick={() => handleOpenView(item.view)}
              disabled={isDisabled}
            >
              <span className="dock-button-title">{item.title}</span>
            </button>
          )
        })}
      </nav>

      <div className="topbar-side" aria-hidden="true" />
    </header>
  )
}

export default TopBar
