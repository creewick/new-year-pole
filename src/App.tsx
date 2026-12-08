import { useSyncExternalStore } from 'react'
import { GameScreen } from './screens/GameScreen'
import { SetupScreen } from './screens/SetupScreen'

const subscribe = (onChange: () => void) => {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

function App() {
  const hash = useSyncExternalStore(subscribe, () => location.hash)
  return hash === '#/setup' ? <SetupScreen /> : <GameScreen />
}

export default App
