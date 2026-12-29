import { useState } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom'

import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'

import Products from './pages/Products'
import Categories from './pages/Categories'
import SalesHistory from './pages/SalesHistory'
import NewSale from './pages/NewSale'
import AuthGuard from "./components/AuthGuard";
import Settings from "./pages/Settings";


function App() {

  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <BrowserRouter>

      <AuthGuard>


        <div className="min-h-screen bg-slate-50 text-slate-900">

          <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
          />

          <div className="lg:ml-64">

            <Navbar
              onMenuClick={() => setSidebarOpen(true)}
            />

            <main className="p-5 lg:p-8">

              <Routes>

                <Route path="/" element={<Dashboard />} />

                <Route
                  path="/products"
                  element={<Products />}
                />

                <Route
                  path="/categories"
                  element={<Categories />}
                />

                <Route
                  path="/sales"
                  element={<NewSale />}
                />

                <Route
                  path="/sales-history"
                  element={<SalesHistory/>}
                />

                <Route
                  path="/settings"
                  element={<Settings/>}
                />

              </Routes>

            </main>

          </div>

        </div>
      </AuthGuard>

    </BrowserRouter>
  )
}

export default App