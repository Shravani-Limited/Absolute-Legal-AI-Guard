import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { RecaptchaProvider } from '@/components/RecaptchaProvider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RecaptchaProvider>
      <App />
    </RecaptchaProvider>
  </StrictMode>,
)
