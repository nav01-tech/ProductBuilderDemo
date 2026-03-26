import { GameProvider, useGameContext } from './context/GameContext'
import { LandingPage } from './components/LandingPage'
import { CategorySelect } from './components/CategorySelect'
import { GameBoard } from './components/GameBoard'
import { WinScreen } from './components/WinScreen'

function AppScreens() {
  const { screen, navigateTo, startGame } = useGameContext()

  return (
    <div className="min-h-screen bg-slate-50">
      {screen === 'landing' && (
        <LandingPage onStart={() => navigateTo('category')} />
      )}
      {screen === 'category' && (
        <CategorySelect
          onSelect={id => startGame(id)}
          onBack={() => navigateTo('landing')}
        />
      )}
      {screen === 'game' && <GameBoard />}
      {screen === 'win' && <WinScreen />}
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <AppScreens />
    </GameProvider>
  )
}
