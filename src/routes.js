import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Accordion = React.lazy(() => import('./views/dashboard/Dashboard'))
const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/allocation', name: 'Allocation', element: Dashboard },

  { path: '/base', name: 'Base', element: Accordion, exact: true },
  { path: '/base/Accordion', name: 'Accordion', element: Accordion },
]

export default routes
