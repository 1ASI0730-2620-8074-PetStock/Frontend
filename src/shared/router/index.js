import { createRouter, createWebHistory } from 'vue-router'
import { useIdentityStore } from '@/iam/application/identity.store.js'
import Layout from '@/shared/presentation/components/layout.vue'
import LoginView from '@/iam/presentation/views/login.view.vue'
import RegisterView from '@/iam/presentation/views/register.view.vue'
import DashboardView from '@/shared/presentation/views/dashboard.view.vue'
import TermsView from '@/shared/presentation/views/terms.view.vue'
import ProductCatalogView from '@/catalog/presentation/views/product-catalog.view.vue'
import StockDashboardView from '@/inventory/presentation/views/stock-dashboard.view.vue'
import PosSaleView from '@/sales/presentation/views/pos-sale.view.vue'
import PurchasesView from '@/purchases/presentation/views/purchases.view.vue'
import CashShiftsView from '@/cash-shifts/presentation/views/cash-shifts.view.vue'
import AnalyticsDashboardView from '@/analytics/presentation/views/analytics-dashboard.view.vue'
import profileRoutes from '@/profile/presentation/profile-routes.js'
import CustomerListView from '@/customer/presentation/views/customer-list.view.vue'

const routes = [
    { path: '/login', name: 'login', component: LoginView },
    { path: '/register', name: 'register', component: RegisterView },
    // Public view, also linked from the footer of the Landing Page
    { path: '/terms', name: 'terms', component: TermsView },
    {
        // Todas estas vistas se muestran dentro del layout con la barra lateral
        path: '/',
        component: Layout,
        meta: { requiresAuth: true },
        children: [
            { path: '', redirect: '/dashboard' },
            { path: 'dashboard', name: 'dashboard', component: DashboardView },
            { path: 'catalog', name: 'catalog', component: ProductCatalogView },
            { path: 'inventory', name: 'inventory', component: StockDashboardView },
            { path: 'sales', name: 'sales', component: PosSaleView },
            { path: 'purchases', name: 'purchases', component: PurchasesView },
            { path: 'cash-shifts', name: 'cash-shifts', component: CashShiftsView },
            { path: 'customers', name: 'customers', component: CustomerListView },
            { path: 'analytics', name: 'analytics', component: AnalyticsDashboardView },
            { path: 'profile', children: profileRoutes }
        ]
    }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

// Si la ruta necesita sesión y no hay usuario, se envía al login
router.beforeEach((to) => {
    const identityStore = useIdentityStore()
    const needsLogin = to.matched.some(record => record.meta.requiresAuth)
    if (needsLogin && !identityStore.isAuthenticated) return { name: 'login' }
    return true
})

export default router
