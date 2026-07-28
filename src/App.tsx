import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppProvider } from './state/AppContext'
import { Layout } from './components/Layout'
import { TodayPage } from './pages/TodayPage'
import { WeekPage } from './pages/WeekPage'
import { ShoppingPage } from './pages/ShoppingPage'
import { RecipesPage } from './pages/RecipesPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<TodayPage />} />
            <Route path="woche" element={<WeekPage />} />
            <Route path="einkauf" element={<ShoppingPage />} />
            <Route path="rezepte" element={<RecipesPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
