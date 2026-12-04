import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import esES from 'antd/locale/es_ES'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
import './styles/global.css'
import App from './App.tsx'

dayjs.locale('es')

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      locale={esES}
      theme={{
        // Deben coincidir con src/styles/variables.css (antd no lee variables CSS)
        token: {
          colorPrimary: '#2f6bff',
          colorText: '#1f2937',
          colorTextSecondary: '#6b7280',
          colorBorder: '#e5e7eb',
          colorBgLayout: '#f5f7fb',
          borderRadius: 12,
          controlHeightLG: 50, // alto de inputs, selects y botones size="large"
          fontFamily: 'Inter, sans-serif',
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>,
)
