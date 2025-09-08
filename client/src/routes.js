import React from 'react'

const Dashboard = React.lazy(() => import('./views/dashboard/Dashboard'))
const Colors = React.lazy(() => import('./views/theme/colors/Colors'))
const Typography = React.lazy(() => import('./views/theme/typography/Typography'))


// Base
const Accordion = React.lazy(() => import('./views/base/accordion/Accordion'))
const Breadcrumbs = React.lazy(() => import('./views/base/breadcrumbs/Breadcrumbs'))
const Cards = React.lazy(() => import('./views/base/cards/Cards'))
const Carousels = React.lazy(() => import('./views/base/carousels/Carousels'))
const Collapses = React.lazy(() => import('./views/base/collapses/Collapses'))
const ListGroups = React.lazy(() => import('./views/base/list-groups/ListGroups'))
const Navs = React.lazy(() => import('./views/base/navs/Navs'))
const Paginations = React.lazy(() => import('./views/base/paginations/Paginations'))
const Placeholders = React.lazy(() => import('./views/base/placeholders/Placeholders'))
const Popovers = React.lazy(() => import('./views/base/popovers/Popovers'))
const Progress = React.lazy(() => import('./views/base/progress/Progress'))
const Spinners = React.lazy(() => import('./views/base/spinners/Spinners'))
const Tables = React.lazy(() => import('./views/base/tables/Tables'))
const ProductTables = React.lazy(() => import('./views/base/tables/ProductTables'))
const ParameterTables  = React.lazy(() => import('./views/base/tables/ParameterTables '))
const AgentTables  = React.lazy(() => import('./views/base/tables/AgentTables'))
const RoleTables  = React.lazy(() => import('./views/base/tables/RoleTables'))
const NfcTables  = React.lazy(() => import('./views/base/tables/NfcTables'))
const ProductionTables  = React.lazy(() => import('./views/base/tables/ProductionTables'))
const ShiftPlan = React.lazy(() => import('./views/base/tables/ShiftPlan'))
const Tooltips = React.lazy(() => import('./views/base/tooltips/Tooltips'))

// Buttons
const ButtonGroups = React.lazy(() => import('./views/buttons/button-groups/ButtonGroups'))
const Dropdowns = React.lazy(() => import('./views/buttons/dropdowns/Dropdowns'))

//Forms 
const ChecksRadios = React.lazy(() => import('./views/forms/checks-radios/ChecksRadios'))
const FloatingLabels = React.lazy(() => import('./views/forms/floating-labels/FloatingLabels'))
const SignUp = React.lazy(() => import('./views/pages/authenticate/SignUp'))
const FormControl = React.lazy(() => import('./views/forms/form-control/FormControl'))
const UpdateMaterial = React.lazy(() => import('./views/forms/form-control/UpdateMaterial'))
const AddProduct = React.lazy(() => import('./views/pages/product/AddProduct'))
const UpdateProduct = React.lazy(() => import('./views/pages/product/UpdateProduct'))
const AddParameter = React.lazy(() => import('./views/pages/parameter/AddParameter'))
const ViewDetailsProduct = React.lazy(() => import('./views/pages/product/ViewDetailsProduct'))
const UpdateParameter = React.lazy(() => import('./views/pages/parameter/UpdateParameter'))
const AddRole = React.lazy(() => import('./views/pages/role/AddRole'))
const UpdateRole = React.lazy(() => import('./views/pages/role/UpdateRole'))
const AddAgent = React.lazy(() => import('./views/pages/agent/AddAgent'))
const UpdateAgent = React.lazy(() => import('./views/pages/agent/UpdateAgent'))
const AddNfc = React.lazy(() => import('./views/pages/nfc/AddNfc'))
const UpdateNfc = React.lazy(() => import('./views/pages/nfc/UpdateNfc'))
const AddProduction = React.lazy(() => import('./views/pages/production/AddProduction'))
const UpdateProduction = React.lazy(() => import('./views/pages/production/UpdateProduction'))
const ViewDetailsProduction = React.lazy(() => import('./views/pages/production/ViewDetailsProduction'))
const ListOfOrders = React.lazy(() => import('./views/pages/order/ListOfOrders'))
const ManageOrders = React.lazy(() => import('./views/pages/order/ManageOrders'))
const CompanyInformation = React.lazy(() => import('./views/pages/order//CompanyInformation//'))
const ViewDetailsOrder = React.lazy(() => import('./views/pages/order/ViewDetailsOrder'))
const InputGroup = React.lazy(() => import('./views/forms/input-group/InputGroup'))
const Layout = React.lazy(() => import('./views/forms/layout/Layout'))
const Range = React.lazy(() => import('./views/forms/range/Range'))
const Select = React.lazy(() => import('./views/forms/select/Select'))
const Validation = React.lazy(() => import('./views/forms/validation/Validation'))
const ForgotPassword = React.lazy(() => import('./views/pages/login/forgotPassword'))
const ResetPassword = React.lazy(() => import('./views/pages/login/resetPassword'))


const Charts = React.lazy(() => import('./views/charts/Charts'))

// Icons
const CoreUIIcons = React.lazy(() => import('./views/icons/coreui-icons/CoreUIIcons'))
const Flags = React.lazy(() => import('./views/icons/flags/Flags'))
const Brands = React.lazy(() => import('./views/icons/brands/Brands'))

// Notifications
const Alerts = React.lazy(() => import('./views/notifications/alerts/Alerts'))
const Badges = React.lazy(() => import('./views/notifications/badges/Badges'))
const Modals = React.lazy(() => import('./views/notifications/modals/Modals'))
const Toasts = React.lazy(() => import('./views/notifications/toasts/Toasts'))

const Widgets = React.lazy(() => import('./views/widgets/Widgets'))

const routes = [
  { path: '/', exact: true, name: 'Home' },
  { path: '/dashboard', name: 'Dashboard', element: Dashboard },
  { path: '/theme', name: 'Theme', element: Colors, exact: true },
  { path: '/theme/colors', name: 'Colors', element: Colors },
  { path: '/theme/typography', name: 'Typography', element: Typography },
  { path: '/base', name: 'Base', element: Cards, exact: true },
  { path: '/base/accordion', name: 'Accordion', element: Accordion },
  { path: '/base/breadcrumbs', name: 'Breadcrumbs', element: Breadcrumbs },
  { path: '/base/cards', name: 'Cards', element: Cards },
  { path: '/base/carousels', name: 'Carousel', element: Carousels },
  { path: '/base/collapses', name: 'Collapse', element: Collapses },
  { path: '/base/list-groups', name: 'List Groups', element: ListGroups },
  { path: '/base/navs', name: 'Navs', element: Navs },
  { path: '/base/paginations', name: 'Paginations', element: Paginations },
  { path: '/base/placeholders', name: 'Placeholders', element: Placeholders },
  { path: '/base/popovers', name: 'Popovers', element: Popovers },
  { path: '/base/progress', name: 'Progress', element: Progress },
  { path: '/base/spinners', name: 'Spinners', element: Spinners },
  { path: '/base/tables', name: 'Tables', element: Tables },
  { path: '/base/products-tables', name: 'ProductTables', element: ProductTables },
  { path: '/base/parameter-tables', name: 'ParameterTables ', element: ParameterTables  },
  { path: '/base/role-tables', name: 'RoleTables ', element:  RoleTables },
  { path: '/base/agent-tables', name: 'AgentTables ', element: AgentTables },
  { path: '/base/nfc-tables', name: 'NfcTables ', element: NfcTables },
  { path: '/base/production-tables', name: 'ProductionTables ', element: ProductionTables },
  { path: '/base/shiftplan', name: 'ShiftPlan ', element: ShiftPlan},
  { path: '/base/tooltips', name: 'Tooltips', element: Tooltips },
  { path: '/buttons/dropdowns', name: 'Dropdowns', element: Dropdowns },
  { path: '/buttons/button-groups', name: 'Button Groups', element: ButtonGroups },
  { path: '/charts', name: 'Charts', element: Charts },
  { path: '/forms', name: 'Forms', element: FormControl, exact: true },
  { path: '/forms/form-control', name: 'Form Control', element: FormControl },
  { path: '/forms/material/update/:id', name: 'Form Control', element: UpdateMaterial },
  { path: '/signUp', name: 'SignUp ', element: SignUp },
  { path: '/pages/product', name: 'Product ', element: AddProduct },
  { path: '/pages/product/update/:id', name: 'Product ', element: UpdateProduct },
  { path: '/pages/product/ViewDetailsProduct/:productId', name: 'ViewDetailsProduct', element: ViewDetailsProduct },
  { path: '/pages/parameter', name: 'Parameter', element: AddParameter },
  { path: '/pages/parameter/update/:id', name: 'Parameter ', element: UpdateParameter },
  { path: '/pages/role', name: 'Role', element: AddRole },
  { path: '/pages/role/update/:id', name: 'Role', element: UpdateRole},
  { path: '/pages/agent', name: 'Agent', element: AddAgent },
  { path: '/pages/agent/update/:id', name: 'Agent', element: UpdateAgent },
  { path: '/pages/nfc', updatename: 'Nfc', element: AddNfc },
  { path: '/pages/forgotpassword', updatename: 'ForgotPassword', element: ForgotPassword },
  { path: '/pages/resetpassword', updatename: 'ResetPassword', element: ResetPassword },
  { path: '/pages/nfcTag/update/:id', name: 'Nfc', element: UpdateNfc},
  { path: '/pages/order/viewDetailsOrder/:orderId', name: 'ViewDetailsOrder', element: ViewDetailsOrder },
  { path: '/pages/ManageOrders', name: 'ManageOrders ', element: ManageOrders },
  { path: '/pages/ListOrders', name: 'ListOrders ', element: ListOfOrders},
  { path: '/pages/CompanyInformation/:orderId', name: 'CompanyInformation ', element: CompanyInformation},
  { path: '/pages/production/viewDetails/:orderId', name: 'ViewDetailsProduction', element: ViewDetailsProduction },
  { path: '/pages/production', updatename: 'production', element: AddProduction },
  { path: '/pages/production/update/:orderId', name: 'UpdateProduction', element: UpdateProduction},
  { path: '/forms/select', name: 'Select', element: Select },
  { path: '/forms/checks-radios', name: 'Checks & Radios', element: ChecksRadios },
  { path: '/forms/range', name: 'Range', element: Range },
  { path: '/forms/input-group', name: 'Input Group', element: InputGroup },
  { path: '/forms/floating-labels', name: 'Floating Labels', element: FloatingLabels },
  { path: '/forms/layout', name: 'Layout', element: Layout },
  { path: '/forms/validation', name: 'Validation', element: Validation },
  { path: '/icons', exact: true, name: 'Icons', element: CoreUIIcons },
  { path: '/icons/coreui-icons', name: 'CoreUI Icons', element: CoreUIIcons },
  { path: '/icons/flags', name: 'Flags', element: Flags },
  { path: '/icons/brands', name: 'Brands', element: Brands },
  { path: '/notifications', name: 'Notifications', element: Alerts, exact: true },
  { path: '/notifications/alerts', name: 'Alerts', element: Alerts },
  { path: '/notifications/badges', name: 'Badges', element: Badges },
  { path: '/notifications/modals', name: 'Modals', element: Modals },
  { path: '/notifications/toasts', name: 'Toasts', element: Toasts },
  { path: '/widgets', name: 'Widgets', element: Widgets },
]


export default routes
