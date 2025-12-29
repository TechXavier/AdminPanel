import React from 'react'
import CIcon from '@coreui/icons-react'
import HowToRegIcon from '@mui/icons-material/HowToReg'
import Home from '@mui/icons-material/Home'
import {
  cilBell,
  cilCalculator,
  cilChartPie,
  cilCursor,
  cilDescription,
  cilDrop,
  cilExternalLink,
  cilNotes,
  cilPencil,
  cilPuzzle,
  cilSpeedometer,
  cilStar,
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'

const _nav = [
  {
    component: CNavItem,
    name: 'HOME',
    to: '/allocation',
    icon: <Home style={{ fontSize: 20, color: '#fff', marginRight: '10px' }} />,
  },

  {
    component: CNavGroup,
    name: 'Registration',
    to: '/base',
    icon: <HowToRegIcon style={{ fontSize: 20, color: '#fff', marginRight: '10px' }} />,
    items: [
      {
        component: CNavItem,
        name: 'Agent Allocation',
        to: '/allocation',
      },
    ],
  },
]

export default _nav
