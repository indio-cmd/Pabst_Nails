import { useState } from 'react'
import AdminLayout from '../components/AdminLayout.jsx'
import AppointmentPanel from '../components/AppointmentPanel.jsx'
import AvailabilityPanel from '../components/AvailabilityPanel.jsx'
import BlockedTimesPanel from '../components/BlockedTimesPanel.jsx'

const PANELS = {
  appointments: AppointmentPanel,
  availability: AvailabilityPanel,
  blocks: BlockedTimesPanel,
}

export default function AdminDashboardPage() {
  const [activeSection, setActiveSection] = useState('appointments')
  const ActivePanel = PANELS[activeSection]
  return (
    <AdminLayout activeSection={activeSection} onSectionChange={setActiveSection}>
      <ActivePanel />
    </AdminLayout>
  )
}
