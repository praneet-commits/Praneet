import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/figtree'
import './styles.css'
import { App } from './App'

const Router = __PREVIEW__ ? MemoryRouter : BrowserRouter
createRoot(document.getElementById('root')!).render(<Router><App /></Router>)
