import React from 'react'
import CIcon from '@coreui/icons-react'
import {
  
  cilUserPlus,
  cilAlarm,
  cilBell,
  cilCalculator,
  cilCalendar,
  cilChartPie,
  cilControl,
  cilCursor,
  cilDescription,
  cilDrop,
  cilEqualizer,
  cilFindInPage,
  cilHome,
  cilNotes,
  cilPencil,
  cilPregnant,
  cilPuzzle,
  cilReportSlash,
  cilShareBoxed,
  cilSpeedometer,
  cilStar,
  cilStorage,
  cilUser,
  cilWarning,
  cilInbox,
  cilBuilding,
  cilList,
  cilIndustry,
  cilIndustrySlash,
  cilTask,
  cilClipboard,
  cilBarcode,
  cilSettings,
  cilOptions,
  cilQrCode,
  
} from '@coreui/icons'
import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'




const _nav = [
  
  {
    component: CNavItem,
    name: 'Dashboard',
    to: '/dashboard',
    icon: <CIcon icon={cilHome} customClassName="nav-icon" />,
   
  },
  
  {
    component: CNavTitle,
    name: 'Resources',
  },
  /*{
    component: CNavGroup,
    name: 'Base',
    to: '/base',
    icon: <CIcon icon={cilPuzzle} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Accordion',
        to: '/base/accordion',
      },
      {
        component: CNavItem,
        name: 'Breadcrumb',
        to: '/base/breadcrumbs',
      },
      {
        component: CNavItem,
        name: 'Cards',
        to: '/base/cards',
      },
      {
        component: CNavItem,
        name: 'Carousel',
        to: '/base/carousels',
      },
      {
        component: CNavItem,
        name: 'Collapse',
        to: '/base/collapses',
      },
      {
        component: CNavItem,
        name: 'List group',
        to: '/base/list-groups',
      },
      {
        component: CNavItem,
        name: 'Navs & Tabs',
        to: '/base/navs',
      },
      {
        component: CNavItem,
        name: 'Pagination',
        to: '/base/paginations',
      },
      {
        component: CNavItem,
        name: 'Placeholders',
        to: '/base/placeholders',
      },
      {
        component: CNavItem,
        name: 'Popovers',
        to: '/base/popovers',
      },
      {
        component: CNavItem,
        name: 'Progress',
        to: '/base/progress',
      },
      {
        component: CNavItem,
        name: 'Spinners',
        to: '/base/spinners',
      },
      {
        component: CNavItem,
        name: 'Tables',
        to: '/base/tables',
      },
      {
        component: CNavItem,
        name: 'Tooltips',
        to: '/base/tooltips',
      },
    ],
  },*/


  
 
  {
    component: CNavGroup,
    name: 'Materials',
    icon: <CIcon icon={cilStorage} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Add Material',
        to: '/forms/form-control',
      },
      {
        component: CNavItem,
        name: ' List of Materials',
        to: '/base/tables',
      },
      /*{
        component: CNavItem,
        name: 'Checks & Radios',
        to: '/forms/checks-radios',
      },
      {
        component: CNavItem,
        name: 'Range',
        to: '/forms/range',
      },
      {
        component: CNavItem,
        name: 'Input Group',
        to: '/forms/input-group',
      },
      {
        component: CNavItem,
        name: 'Floating Labels',
        to: '/forms/floating-labels',
      },
      {
        component: CNavItem,
        name: 'Layout',
        to: '/forms/layout',
      },
      {
        component: CNavItem,
        name: 'Validation',
        to: '/forms/validation',
      },*/
    ],
  },
  {
    component: CNavGroup,
    name: 'Nfc Tags',
    icon: <CIcon icon={cilQrCode} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'Add Nfc Tag',
        to: '/pages/nfc',
      },
      {
        component: CNavItem,
        name: ' List of Nfc Tags ',
        to: '/base/nfc-tables',
      },
      
    ],
  },
  {
    component: CNavGroup,
    name: 'Agents',
    icon: <CIcon icon={cilUserPlus} customClassName="nav-icon" />,
    items: [
     {
        component: CNavItem,
        name: 'Add Agent',
        to: '/pages/agent',
      },
      {
        component: CNavItem,
        name: 'List of Agents',
        to: '/base/agent-tables',
      },
     
   
    ],
  },
  /*{
    component: CNavItem,
    name: 'Charts',
    to: '/charts',
    icon: <CIcon icon={cilChartPie} customClassName="nav-icon" />,
  },
  {
    component: CNavGroup,
    name: 'Icons',
    icon: <CIcon icon={cilStar} customClassName="nav-icon" />,
    items: [
      {
        component: CNavItem,
        name: 'CoreUI Free',
        to: '/icons/coreui-icons',
        badge: {
          color: 'success',
          text: 'NEW',
        },
      },
      {
        component: CNavItem,
        name: 'CoreUI Flags',
        to: '/icons/flags',
      },
      {
        component: CNavItem,
        name: 'CoreUI Brands',
        to: '/icons/brands',
      },
    ],
  },
  
  {
    component: CNavItem,
    name: 'Widgets',
    to: '/widgets',
    icon: <CIcon icon={cilCalculator} customClassName="nav-icon" />,
    badge: {
      color: 'info',
      text: 'NEW',
    },
  },*/
  {
    component: CNavTitle,
    name: 'Processes',
  },
  
  {
    component: CNavGroup,
    name: 'Roles',
    icon: <CIcon icon={cilTask} customClassName="nav-icon" />,
    items: [
    
      {
        component: CNavItem,
        name: 'Add Role',
        to: '/pages/role',
      },
      {
        component: CNavItem,
        name: 'List of Roles',
        to: '/base/role-tables',
      },
    ],
  },
  
  {
    component: CNavGroup,
    name: 'Products Types',
    icon: <CIcon icon={cilBarcode} customClassName="nav-icon" />,
    items: [
      /*{
        component: CNavItem,
        name: 'Login',
        to: '/login',
      },
      {
        component: CNavItem,
        name: 'Register',
        to: '/register',
      },
      {
        component: CNavItem,
        name: 'Error 404',
        to: '/404',
      },*/
      {
        component: CNavItem,
        name: 'Add Product',
        to: '/pages/product',
      },
      {
        component: CNavItem,
        name: 'List of Product',
        to: '/base/products-tables',
      },
    ],
  },
  {
    component: CNavGroup,
    name: 'Quality Parameters',
    icon: <CIcon icon={cilEqualizer} customClassName="nav-icon" />,
    items: [
    
     
      {
        component: CNavItem,
        name: 'List of Quality Parameter',
        to: '/base/parameter-tables',
      },
    ],
  },
  /*{
    component: CNavItem,
    name: 'Docs',
    href: 'https://coreui.io/
    react/docs/templates/installation/',
    icon: <CIcon icon={cilDescription} customClassName="nav-icon" />,
  },*/
  {
    component: CNavTitle,
    name: 'Plannig',
  },
  {
    component: CNavGroup,
    name: 'Orders',
    to: '/theme/colors',
    icon: <CIcon icon={cilInbox} customClassName="nav-icon" />,
    items: [
      {
         component: CNavItem,
         name: 'Manage Orders',
         to: '/pages/ManageOrders',
       },
       {
         component: CNavItem,
         name: 'List of Orders',
         to: '/pages/ListOrders',
       },
      ],
  },
  {
    component: CNavGroup,
    name: 'Orders Production',
    to: '/theme/typography',
    icon: <CIcon icon={cilTask} customClassName="nav-icon" />,
    items: [
      {
         component: CNavItem,
         name: 'Add Order Production',
         to: '/pages/production',
       },
       {
         component: CNavItem,
         name: 'List of Orders Production',
         to: '/base/production-tables',
       },
      
      ],
  },
  {
    component: CNavItem,
    name: 'Orders Production Status ',
    to: '/base/shiftplan',
    icon: <CIcon icon={cilCalendar} customClassName="nav-icon" />,

  },

]

export default _nav
