import React, { useState } from 'react'
import ReactDOM from 'react-dom/client'
import HeroPage from './HeroPage.jsx'
import AppCore  from './AppCore.jsx'
import './AppStyles.css'

function App() {
  const [showMenu, setShowMenu] = useState(false)

  return showMenu
    ? <AppCore />
    : <HeroPage onEnter={() => setShowMenu(true)} />
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
