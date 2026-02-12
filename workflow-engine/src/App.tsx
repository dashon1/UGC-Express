import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { supabase } from './lib/supabase'
import { ThemeProvider } from './lib/theme'
import { User } from '@supabase/supabase-js'
import Dashboard from './pages/Dashboard'
import WorkflowBuilder from './pages/WorkflowBuilder'
import ExecutionMonitor from './pages/ExecutionMonitor'
import Login from './pages/Login'
import AdminDashboard from './pages/AdminDashboard'
import UserManagement from './pages/UserManagement'
import Integrations from './pages/Integrations'
import EnhancedCRM from './pages/EnhancedCRM'
import ApprovalDashboard from './pages/ApprovalDashboard'
import ToolMarketplace from './pages/ToolMarketplace'
import ToolManagement from './pages/ToolManagement'
import AIIllustrationGenerator from './pages/AIIllustrationGenerator'
import Footer from './components/Footer'

const queryClient = new QueryClient()

function App() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <Router>
          <div className="min-h-screen flex flex-col">
            <div className="flex-1">
              <Routes>
                <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
                <Route path="/" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
                <Route path="/builder/:id?" element={user ? <WorkflowBuilder user={user} /> : <Navigate to="/login" />} />
                <Route path="/executions/:id?" element={user ? <ExecutionMonitor user={user} /> : <Navigate to="/login" />} />
                <Route path="/integrations" element={user ? <Integrations user={user} /> : <Navigate to="/login" />} />
                <Route path="/admin" element={user ? <AdminDashboard user={user} /> : <Navigate to="/login" />} />
                <Route path="/admin/users" element={user ? <UserManagement user={user} /> : <Navigate to="/login" />} />
                <Route path="/admin/crm" element={user ? <EnhancedCRM user={user} /> : <Navigate to="/login" />} />
                <Route path="/admin/approvals" element={user ? <ApprovalDashboard user={user} /> : <Navigate to="/login" />} />
                <Route path="/tools" element={user ? <ToolMarketplace user={user} /> : <Navigate to="/login" />} />
                <Route path="/tools/manage" element={user ? <ToolManagement user={user} /> : <Navigate to="/login" />} />
                <Route path="/ai-illustration-generator" element={user ? <AIIllustrationGenerator user={user} /> : <Navigate to="/login" />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </Router>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

export default App
