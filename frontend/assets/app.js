const { createApp, ref, reactive, computed, onMounted, watch } = Vue;

// ============ STORE ============
const store = reactive({
    user: null,
    token: null,
    sidebarOpen: window.innerWidth > 768,
    loading: false,
    notifications: [],
    // Data
    dashboard: {
        todayOrders: 156,
        todayRevenue: 2340.50,
        rating: 4.7,
        pendingOrders: 8,
        activeSuppliers: 12
    },
    weather: { temp: 72, condition: '晴朗', icon: 'sun' },
    suppliers: [],
    orders: [],
    analytics: {
        weekly: [120, 145, 132, 156, 148, 165],
        categories: [
            { name: '肉类', amount: 850, percentage: 36 },
            { name: '蔬菜', amount: 620, percentage: 26 },
            { name: '包装', amount: 520, percentage: 22 },
            { name: '调味', amount: 380, percentage: 16 }
        ]
    }
});

// Load saved data
const loadSavedData = () => {
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('user');
    if (token && user) {
        store.token = token;
        store.user = JSON.parse(user);
    }
    store.suppliers = JSON.parse(localStorage.getItem('suppliers') || '[]');
    store.orders = JSON.parse(localStorage.getItem('orders') || '[]');
};

loadSavedData();

// ============ AUTH ============
const login = async (phone, password) => {
    store.loading = true;
    await new Promise(r => setTimeout(r, 800));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.phone === phone && u.password === password);
    if (user) {
        store.token = 'token_' + Date.now();
        store.user = user;
        localStorage.setItem('token', store.token);
        localStorage.setItem('user', JSON.stringify(user));
        addNotification('登录成功', 'success');
    } else {
        addNotification('手机号或密码错误', 'error');
    }
    store.loading = false;
    return !!user;
};

const register = async (phone, password, name, restaurantName) => {
    store.loading = true;
    await new Promise(r => setTimeout(r, 800));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.phone === phone)) {
        store.loading = false;
        addNotification('手机号已注册', 'error');
        return false;
    }
    const user = { phone, password, name, restaurantName, avatar: name[0] };
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    store.token = 'token_' + Date.now();
    store.user = user;
    localStorage.setItem('token', store.token);
    localStorage.setItem('user', JSON.stringify(user));
    addNotification('注册成功', 'success');
    store.loading = false;
    return true;
};

const logout = () => {
    store.token = null;
    store.user = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    addNotification('已退出登录');
};

// ============ NOTIFICATIONS ============
const addNotification = (message, type = 'info') => {
    store.notifications.unshift({ id: Date.now(), message, type });
    setTimeout(() => {
        store.notifications.pop();
    }, 3000);
};

// ============ COMPONENTS ============

// Login Page
const LoginPage = {
    template: `
        <div class="min-h-screen flex bg-slate-100">
            <!-- Left Side - Branding -->
            <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-emerald-600 to-teal-700 items-center justify-center p-12">
                <div class="max-w-md">
                    <div class="flex items-center gap-4 mb-8">
                        <div class="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
                            <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M12 2C6.48 2 2 6.48 2 12c0 5.52 4.48 10 10s10 4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s-8 3.59-8 8 3.59-8 8-8c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 3.5 4.1 4.1 1.35 3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1-1.35-3.5-4.1-5.5l3.5-3.1 5.5-3.5 4.1-4.1c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 3.5 4.1 4.1 1.35 3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 4.1 4.1 1.35 3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 3.5 4.1 4.1 1.35-3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 4.1 4.1 1.35 3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1c0 2.35 1.35 3.5 4.1l-3.5-3.1 5.5-3.5 4.1 4.1 1.35 3.5 4.1 5.5l3.5-3.1 5.5-3.5 4.1-4.1z"/>
                            </svg>
                        </div>
                        <h1 class="text-4xl font-bold text-white mb-3">Restaurant OS</h1>
                        <p class="text-emerald-100 text-lg">您的智能餐厅管理助手</p>
                    </div>

                    <!-- Features -->
                    <div class="space-y-4">
                        <div class="flex items-center gap-3 text-white/90">
                            <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">📊</div>
                            <span>实时营业数据洞察</span>
                        </div>
                        <div class="flex items-center gap-3 text-white/90">
                            <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">📱</div>
                            <span>短信智能管理</span>
                        </div>
                        <div class="flex items-center gap-3 text-white/90">
                            <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">🛒</div>
                            <span>供应商一键下单</span>
                        </div>
                        <div class="flex items-center gap-3 text-white/90">
                            <div class="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">⚡</div>
                            <span>AI 助手决策</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Right Side - Form -->
            <div class="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div class="w-full max-w-md">
                    <div class="bg-white rounded-2xl shadow-2xl p-8">
                        <h2 class="text-2xl font-bold text-slate-800 mb-6">{{ mode === 'login' ? '欢迎回来' : '创建账号' }}</h2>

                        <form @submit.prevent="handleSubmit" class="space-y-4">
                            <div v-if="mode === 'register'" class="space-y-4">
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">餐厅名称</label>
                                    <input v-model="form.restaurantName" type="text" required
                                        class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                                        placeholder="例如：好味道">
                                </div>
                                <div>
                                    <label class="block text-sm font-medium text-slate-700 mb-1">您的姓名</label>
                                    <input v-model="form.name" type="text" required
                                        class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                                        placeholder="例如：张老板">
                                </div>
                            </div>

                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-1">手机号</label>
                                <input v-model="form.phone" type="tel" required
                                    class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                                    placeholder="+86 138 xxxx xxxx">
                            </div>

                            <div>
                                <label class="block text-sm font-medium text-slate-700 mb-1">密码</label>
                                <input v-model="form.password" type="password" required
                                    class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                                    placeholder="•••••••••">
                            </div>

                            <button type="submit" :disabled="loading"
                                class="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50">
                                {{ loading ? '处理中...' : (mode === 'login' ? '登录' : '注册') }}
                            </button>
                        </form>

                        <div class="mt-6 text-center">
                            <button @click="mode = mode === 'login' ? 'register' : 'login'" class="text-emerald-600 hover:text-emerald-700 font-medium">
                                {{ mode === 'login' ? '还没有账号？立即注册' : '已有账号？立即登录' }}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const mode = ref('login');
        const form = reactive({ phone: '', password: '', name: '', restaurantName: '' });

        const handleSubmit = async () => {
            let success;
            if (mode.value === 'login') {
                success = await login(form.phone, form.password);
            } else {
                success = await register(form.phone, form.password, form.name, form.restaurantName);
            }
            if (success) {
                navigate('dashboard');
            }
        };

        return { mode, form, loading: computed(() => store.loading), handleSubmit };
    }
};

// Dashboard Page
const DashboardPage = {
    template: `
        <div class="p-6 lg:p-8">
            <!-- Header -->
            <div class="mb-8">
                <h1 class="text-2xl lg:text-3xl font-bold text-slate-800">
                    早上好，{{ store.user?.name || '老板' }} 👋
                </h1>
                <p class="text-slate-500">今天是管理餐厅的好日子</p>
            </div>

            <!-- Weather Alert -->
            <div class="mb-6 p-5 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white shadow-lg">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="text-blue-100 text-sm mb-1">今日天气</div>
                        <div class="text-2xl font-semibold">{{ store.weather.condition }} · {{ store.weather.temp }}°F</div>
                    </div>
                    <div class="text-5xl">{{ store.weather.icon === 'sun' ? '☀️' : '🌧️' }}</div>
                </div>
            </div>

            <!-- Stats Grid -->
            <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-slate-500 text-sm">今日订单</span>
                        <div class="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">📦</div>
                    </div>
                    <div class="text-3xl lg:text-4xl font-bold text-slate-800">{{ store.dashboard.todayOrders }}</div>
                    <div class="text-emerald-600 text-sm mt-1">↑ 12% 较昨日</div>
                </div>

                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-slate-500 text-sm">今日营收</span>
                        <div class="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">💰</div>
                    </div>
                    <div class="text-3xl lg:text-4xl font-bold text-slate-800">\${{ store.dashboard.todayRevenue.toFixed(2) }}</div>
                    <div class="text-green-600 text-sm mt-1">↑ 8% 较昨日</div>
                </div>

                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-slate-500 text-sm">待处理订单</span>
                        <div class="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">⏰</div>
                    </div>
                    <div class="text-3xl lg:text-4xl font-bold text-slate-800">{{ store.dashboard.pendingOrders }}</div>
                    <div class="text-amber-600 text-sm mt-1">需要立即处理</div>
                </div>

                <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                    <div class="flex items-center justify-between mb-3">
                        <span class="text-slate-500 text-sm">评分</span>
                        <div class="w-10 h-10 bg-yellow-100 rounded-xl flex items-center justify-center">⭐</div>
                    </div>
                    <div class="text-3xl lg:text-4xl font-bold text-slate-800">{{ store.dashboard.rating }}/5</div>
                    <div class="text-yellow-600 text-sm mt-1">来自 128 条评价</div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
                <button @click="navigate('orders')" class="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-300 transition-all text-left">
                    <div class="w-14 h-14 bg-emerald-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">📦</div>
                    <h3 class="text-lg font-semibold text-slate-800">供应商管理</h3>
                    <p class="text-slate-500 mt-1">{{ store.suppliers.length }} 家供应商</p>
                </button>

                <button @click="navigate('newOrder')" class="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-300 transition-all text-left">
                    <div class="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">📝</div>
                    <h3 class="text-lg font-semibold text-slate-800">新建订单</h3>
                    <p class="text-slate-500 mt-1">快速下单给供应商</p>
                </button>

                <button @click="navigate('analytics')" class="group bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:border-emerald-300 transition-all text-left">
                    <div class="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">📊</div>
                    <h3 class="text-lg font-semibold text-slate-800">数据统计</h3>
                    <p class="text-slate-500 mt-1">查看详细报表</p>
                </button>
            </div>

            <!-- Recent Activity -->
            <div class="mt-8">
                <div class="flex items-center justify-between mb-4">
                    <h2 class="text-xl font-bold text-slate-800">最近活动</h2>
                    <button @click="navigate('orders')" class="text-emerald-600 hover:text-emerald-700 font-medium">查看全部 →</button>
                </div>
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                    <div v-if="store.orders.length === 0" class="p-12 text-center text-slate-500">暂无最近活动</div>
                    <div v-else class="divide-y">
                        <div v-for="order in store.orders.slice(0, 5)" :key="order.id" class="flex items-center justify-between p-4 hover:bg-slate-50 transition">
                            <div>
                                <div class="font-medium text-slate-800">{{ order.items }}</div>
                                <div class="text-sm text-slate-500">{{ order.date }}</div>
                            </div>
                            <span :class="{
                                'bg-amber-100 text-amber-700': order.status === 'pending',
                                'bg-emerald-100 text-emerald-700': order.status === 'completed',
                                'bg-red-100 text-red-700': order.status === 'cancelled'
                            }" class="px-3 py-1 rounded-full text-sm font-medium">
                                {{ order.status === 'pending' ? '待处理' : order.status === 'completed' ? '已完成' : '已取消' }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        return { store };
    }
};

// Orders Page
const OrdersPage = {
    template: `
        <div class="p-6 lg:p-8">
            <!-- Header -->
            <div class="flex items-center justify-between mb-6">
                <div>
                    <h1 class="text-2xl font-bold text-slate-800">订单管理</h1>
                    <p class="text-slate-500">管理所有供应商订单</p>
                </div>
                <button @click="navigate('newOrder')" class="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition">
                    + 新建订单
                </button>
            </div>

            <!-- Filters -->
            <div class="flex gap-2 mb-6">
                <button @click="filter = 'all'" :class="filter === 'all' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'" class="px-5 py-2.5 rounded-xl font-medium transition">全部</button>
                <button @click="filter = 'pending'" :class="filter === 'pending' ? 'bg-amber-500 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'" class="px-5 py-2.5 rounded-xl font-medium transition">待处理 ({{ getCount('pending') }})</button>
                <button @click="filter = 'completed'" :class="filter === 'completed' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'" class="px-5 py-2.5 rounded-xl font-medium transition">已完成 ({{ getCount('completed') }})</button>
                <button @click="filter = 'cancelled'" :class="filter === 'cancelled' ? 'bg-red-500 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'" class="px-5 py-2.5 rounded-xl font-medium transition">已取消 ({{ getCount('cancelled') }})</button>
            </div>

            <!-- Orders List -->
            <div class="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div v-if="filteredOrders.length === 0" class="p-16 text-center text-slate-500">没有找到订单</div>
                <div v-else class="divide-y">
                    <div v-for="order in filteredOrders" :key="order.id" class="p-5 hover:bg-slate-50 transition">
                        <div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                            <div class="flex-1">
                                <div class="flex items-center gap-3 mb-2">
                                    <div :class="{
                                        'bg-amber-100 text-amber-700': order.status === 'pending',
                                        'bg-emerald-100 text-emerald-700': order.status === 'completed',
                                        'bg-red-100 text-red-700': order.status === 'cancelled'
                                    }" class="px-3 py-1 rounded-full text-sm font-medium">
                                        {{ order.status === 'pending' ? '待处理' : order.status === 'completed' ? '已完成' : '已取消' }}
                                    </div>
                                    <span class="text-slate-400 text-sm">{{ order.date }}</span>
                                </div>
                                <div class="font-semibold text-slate-800 text-lg">{{ order.items }}</div>
                                <div class="text-slate-500">供应商: {{ order.supplier }}</div>
                            </div>
                            <div v-if="order.status === 'pending'" class="flex gap-2">
                                <button @click="updateStatus(order.id, 'completed')" class="px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition">完成</button>
                                <button @click="updateStatus(order.id, 'cancelled')" class="px-4 py-2 bg-red-500 text-white rounded-lg text-sm font-medium hover:bg-red-600 transition">取消</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const filter = ref('all');

        const filteredOrders = computed(() => {
            if (filter.value === 'all') return store.orders;
            return store.orders.filter(o => o.status === filter.value);
        });

        const getCount = (status) => store.orders.filter(o => o.status === status).length;

        const updateStatus = (id, status) => {
            const order = store.orders.find(o => o.id === id);
            if (order) {
                order.status = status;
                localStorage.setItem('orders', JSON.stringify(store.orders));
                addNotification(`订单已${status === 'completed' ? '完成' : '取消'}`, status === 'completed' ? 'success' : 'error');
            }
        };

        return { store, filter, filteredOrders, getCount, updateStatus };
    }
};

// New Order Page
const NewOrderPage = {
    template: `
        <div class="p-6 lg:p-8">
            <button @click="navigate('orders')" class="text-slate-600 hover:text-slate-800 mb-6 font-medium">← 返回订单列表</button>
            <h1 class="text-2xl font-bold text-slate-800 mb-2">新建采购订单</h1>
            <p class="text-slate-500 mb-8">选择供应商并填写订单详情</p>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Supplier Selection -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">选择供应商</h2>
                    <div class="space-y-3 max-h-96 overflow-y-auto">
                        <div v-for="sup in store.suppliers" :key="sup.id"
                             @click="selectedSupplier = sup"
                             :class="selectedSupplier?.id === sup.id ? 'border-emerald-500 bg-emerald-50' : 'border-slate-200 hover:border-emerald-300'"
                             class="p-4 border-2 rounded-xl cursor-pointer transition">
                            <div class="flex items-center justify-between mb-2">
                                <span class="font-semibold text-slate-800">{{ sup.name }}</span>
                                <span class="text-xs bg-slate-100 px-2 py-1 rounded text-slate-600">{{ sup.orders || 0 }} 单</span>
                            </div>
                            <div class="text-sm text-slate-500">{{ sup.contact }} · {{ sup.phone }}</div>
                            <div class="flex gap-1 mt-2 flex-wrap">
                                <span v-for="cat in sup.categories" :key="cat" class="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded">{{ cat }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Order Form -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">订单内容</h2>
                    <form @submit.prevent="submitOrder" class="space-y-4">
                        <div class="bg-slate-50 rounded-xl p-4 mb-4">
                            <div class="text-sm text-slate-500 mb-3">采购项目</div>
                            <div v-for="(item, index) in items" :key="index" class="flex gap-2 mb-2">
                                <input v-model="item.name" placeholder="品名" required class="flex-1 px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                                <input v-model.number="item.qty" type="number" placeholder="数量" required class="w-20 px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                                <input v-model="item.unit" placeholder="单位" required class="w-16 px-3 py-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition">
                                <button type="button" @click="items.splice(index, 1)" class="text-red-500 hover:text-red-600 px-2">✕</button>
                            </div>
                            <button type="button" @click="items.push({ name: '', qty: 1, unit: '件' })" class="text-emerald-600 hover:text-emerald-700 text-sm font-medium">+ 添加项目</button>
                        </div>

                        <div v-if="orderPreview" class="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4">
                            <div class="text-sm text-emerald-600 mb-1">订单预览</div>
                            <div class="text-emerald-800 font-medium">{{ orderPreview }}</div>
                        </div>

                        <button type="submit" :disabled="!selectedSupplier || !isValidForm"
                                class="w-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white py-4 rounded-xl font-semibold hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed">
                            提交订单
                        </button>
                    </form>

                    <!-- SMS Helper -->
                    <div v-if="selectedSupplier" class="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                        <div class="flex items-center gap-2 mb-2">
                            <span class="text-xl">📱</span>
                            <span class="font-medium text-blue-800">短信快速下单</span>
                        </div>
                        <p class="text-sm text-blue-600">您也可以发送短信到 Twilio 号码：<br><code class="bg-blue-100 px-2 py-1 rounded mt-2">订{{ orderPreview || '3箱餐盒,10磅猪肉' }}</code></p>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        const selectedSupplier = ref(null);
        const items = ref([{ name: '', qty: 1, unit: '件' }]);

        const isValidForm = computed(() => {
            return selectedSupplier.value && items.value.some(i => i.name);
        });

        const orderPreview = computed(() => {
            const validItems = items.value.filter(i => i.name);
            if (validItems.length === 0) return null;
            return validItems.map(i => `${i.qty}${i.unit}${i.name}`).join(',');
        });

        const submitOrder = async () => {
            const order = {
                id: 'ord_' + Date.now(),
                supplier: selectedSupplier.value.name,
                items: orderPreview.value,
                status: 'pending',
                date: new Date().toLocaleString()
            };
            store.orders.unshift(order);
            localStorage.setItem('orders', JSON.stringify(store.orders));
            addNotification('订单已提交', 'success');
            selectedSupplier.value = null;
            items.value = [{ name: '', qty: 1, unit: '件' }];
            navigate('orders');
        };

        return { store, selectedSupplier, items, isValidForm, orderPreview, submitOrder };
    }
};

// Suppliers Page
const SuppliersPage = {
    template: `
        <div class="p-6 lg:p-8">
            <div class="flex items-center justify-between mb-6">
                <div>
                    <h1 class="text-2xl font-bold text-slate-800">供应商管理</h1>
                    <p class="text-slate-500">管理您的采购供应商</p>
                </div>
                <button @click="showAddModal = true" class="px-6 py-3 bg-emerald-600 text-white rounded-xl font-medium hover:bg-emerald-700 transition">
                    + 添加供应商
                </button>
            </div>

            <!-- Suppliers Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div v-for="sup in store.suppliers" :key="sup.id" class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 hover:shadow-md transition">
                    <div class="flex items-start justify-between mb-4">
                        <div>
                            <h3 class="text-lg font-bold text-slate-800">{{ sup.name }}</h3>
                            <p class="text-slate-500">{{ sup.contact }}</p>
                        </div>
                        <span class="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-medium">{{ sup.orders || 0 }} 单</span>
                    </div>
                    <div class="space-y-3">
                        <div class="flex items-center gap-2 text-slate-600">
                            <span class="text-lg">📞</span>
                            <span>{{ sup.phone }}</span>
                        </div>
                        <div class="flex flex-wrap gap-2">
                            <span v-for="cat in sup.categories" :key="cat" class="bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm">{{ cat }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add Supplier Modal -->
            <div v-if="showAddModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                <div class="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
                    <h3 class="text-xl font-bold text-slate-800 mb-4">添加供应商</h3>
                    <form @submit.prevent="addSupplier" class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">供应商名称</label>
                            <input v-model="newSup.name" type="text" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">联系人</label>
                            <input v-model="newSup.contact" type="text" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">电话</label>
                            <input v-model="newSup.phone" type="tel" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">供应品类（逗号分隔）</label>
                            <input v-model="newSup.categories" type="text" required class="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500" placeholder="猪肉,牛肉,鸡肉">
                        </div>
                        <div class="flex gap-3">
                            <button type="button" @click="showAddModal = false" class="flex-1 py-3 border border-slate-300 rounded-xl hover:bg-slate-50">取消</button>
                            <button type="submit" class="flex-1 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700">添加</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    `,
    setup() {
        const showAddModal = ref(false);
        const newSup = reactive({ name: '', contact: '', phone: '', categories: '' });

        const addSupplier = () => {
            store.suppliers.push({
                id: 'sup_' + Date.now(),
                name: newSup.name,
                contact: newSup.contact,
                phone: newSup.phone,
                categories: newSup.categories.split(',').map(c => c.trim()),
                orders: 0
            });
            localStorage.setItem('suppliers', JSON.stringify(store.suppliers));
            addNotification('供应商添加成功', 'success');
            showAddModal.value = false;
            Object.assign(newSup, { name: '', contact: '', phone: '', categories: '' });
        };

        return { store, showAddModal, newSup, addSupplier };
    }
};

// Analytics Page
const AnalyticsPage = {
    template: `
        <div class="p-6 lg:p-8">
            <h1 class="text-2xl font-bold text-slate-800 mb-2">数据统计</h1>
            <p class="text-slate-500 mb-8">深入了解您的餐厅运营数据</p>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Overview Cards -->
                <div class="lg:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <div class="text-slate-500 text-sm mb-1">今日订单</div>
                        <div class="text-3xl font-bold text-emerald-600">{{ store.dashboard.todayOrders }}</div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <div class="text-slate-500 text-sm mb-1">今日营收</div>
                        <div class="text-3xl font-bold text-blue-600">\${{ store.dashboard.todayRevenue.toFixed(2) }}</div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <div class="text-slate-500 text-sm mb-1">平均客单价</div>
                        <div class="text-3xl font-bold text-purple-600">\${{ (store.dashboard.todayRevenue / store.dashboard.todayOrders).toFixed(2) }}</div>
                    </div>
                    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                        <div class="text-slate-500 text-sm mb-1">客户评分</div>
                        <div class="text-3xl font-bold text-yellow-600">{{ store.dashboard.rating }}/5</div>
                    </div>
                </div>

                <!-- Weekly Chart -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">周度订单趋势</h2>
                    <div class="h-64 flex items-end gap-2">
                        <div v-for="(value, index) in store.analytics.weekly" :key="index" class="flex-1 flex flex-col items-center gap-1">
                            <div class="text-2xl font-bold text-slate-700">{{ value }}</div>
                            <div class="w-full bg-emerald-100 rounded-t" :style="{ height: (value / 200) * 100 + '%' }"></div>
                        </div>
                    </div>
                </div>

                <!-- Categories Breakdown -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">采购品类分布</h2>
                    <div class="space-y-4">
                        <div v-for="cat in store.analytics.categories" :key="cat.name" class="flex items-center gap-3">
                            <div class="flex-1">
                                <div class="flex justify-between mb-1">
                                    <span class="font-medium text-slate-800">{{ cat.name }}</span>
                                    <span class="text-slate-500">\$ {{ cat.amount }}</span>
                                </div>
                                <div class="w-full bg-slate-100 rounded-full h-2">
                                    <div class="bg-emerald-500 h-2 rounded-full transition-all" :style="{ width: cat.percentage + '%' }"></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Supplier Stats -->
                <div class="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">供应商统计</h2>
                    <table class="w-full">
                        <thead>
                            <tr class="text-left border-b border-slate-200">
                                <th class="pb-3 text-slate-500 font-medium">供应商</th>
                                <th class="pb-3 text-slate-500 font-medium">联系人</th>
                                <th class="pb-3 text-slate-500 font-medium text-right">订单数</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="sup in store.suppliers" :key="sup.id" class="border-b border-slate-100">
                                <td class="py-3">{{ sup.name }}</td>
                                <td class="py-3 text-slate-500">{{ sup.contact }}</td>
                                <td class="py-3 text-right font-medium">{{ sup.orders || 0 }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    setup() {
        return { store };
    }
};

// Settings Page
const SettingsPage = {
    template: `
        <div class="p-6 lg:p-8">
            <h1 class="text-2xl font-bold text-slate-800 mb-2">设置</h1>
            <p class="text-slate-500 mb-8">管理您的账户和系统设置</p>

            <div class="space-y-6 max-w-2xl">
                <!-- Profile Card -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">账户信息</h2>
                    <div class="space-y-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">餐厅名称</label>
                            <input v-model="store.user.restaurantName" type="text" class="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-50">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">手机号</label>
                            <input :value="store.user.phone" disabled class="w-full px-4 py-3 border border-slate-300 rounded-xl bg-slate-100 text-slate-500">
                        </div>
                    </div>
                </div>

                <!-- SMS Instructions -->
                <div class="bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
                    <h2 class="text-lg font-bold text-slate-800 mb-4">短信指令</h2>
                    <div class="bg-slate-50 rounded-xl p-4">
                        <div class="space-y-3 text-sm">
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">📊</span>
                                <code class="flex-1">汇总</code>
                                <span class="text-slate-500">获取每日营业汇总</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">📦</span>
                                <code class="flex-1">订3箱餐盒,10磅猪肉</code>
                                <span class="text-slate-500">快速下单</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">❌</span>
                                <code class="flex-1">取消</code>
                                <span class="text-slate-500">取消待处理订单</span>
                            </div>
                            <div class="flex items-center gap-2">
                                <span class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">🚗</span>
                                <code class="flex-1">路线</code>
                                <span class="text-slate-500">获取采购路线</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Logout -->
                <button @click="logout" class="w-full py-4 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition">
                    退出登录
                </button>
            </div>
        </div>
    `,
    setup() {
        const logout = () => {
            if (confirm('确定要退出登录吗？')) {
                store.token = null;
                store.user = null;
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                navigate('login');
            }
        };
        return { store, logout };
    }
};

// Sidebar Component
const Sidebar = {
    template: `
        <div :class="showSidebar ? 'translate-x-0' : '-translate-x-full'" class="fixed inset-y-0 left-0 w-72 bg-slate-900 text-white z-40 transition-transform duration-300 lg:translate-x-0">
            <div class="p-6 flex items-center gap-3 border-b border-slate-700">
                <div class="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center">🍽️</div>
                <span class="font-bold text-lg">Restaurant OS</span>
            </div>
            <nav class="p-4 space-y-2">
                <button @click="navigate('dashboard')" :class="currentPage === 'dashboard' ? 'bg-emerald-600' : 'hover:bg-slate-800'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition">
                    <span>{{ currentPage === 'dashboard' ? '📊' : '📊' }}</span>
                    <span>仪表板</span>
                </button>
                <button @click="navigate('orders')" :class="currentPage === 'orders' ? 'bg-emerald-600' : 'hover:bg-slate-800'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition">
                    <span>{{ currentPage === 'orders' ? '📦' : '📦' }}</span>
                    <span>订单</span>
                </button>
                <button @click="navigate('suppliers')" :class="currentPage === 'suppliers' ? 'bg-emerald-600' : 'hover:bg-slate-800'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition">
                    <span>{{ currentPage === 'suppliers' ? '🏪' : '🏪' }}</span>
                    <span>供应商</span>
                </button>
                <button @click="navigate('analytics')" :class="currentPage === 'analytics' ? 'bg-emerald-600' : 'hover:bg-slate-800'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition">
                    <span>{{ currentPage === 'analytics' ? '📈' : '📈' }}</span>
                    <span>数据</span>
                </button>
                <button @click="navigate('settings')" :class="currentPage === 'settings' ? 'bg-emerald-600' : 'hover:bg-slate-800'" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition">
                    <span>{{ currentPage === 'settings' ? '⚙️' : '⚙️' }}</span>
                    <span>设置</span>
                </button>
            </nav>
        </div>
        <div v-if="showSidebar" @click="store.sidebarOpen = false" class="fixed inset-0 bg-black/50 z-30 lg:hidden"></div>
    `,
    props: ['currentPage'],
    setup(props) {
        return { currentPage: props.currentPage, showSidebar: computed(() => store.sidebarOpen) };
    }
};

// Header Component
const Header = {
    template: `
        <header class="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-20">
            <div class="flex items-center justify-between px-4 lg:px-8 py-4">
                <button @click="store.sidebarOpen = !store.sidebarOpen" class="lg:hidden p-2 hover:bg-slate-100 rounded-xl">
                    <span class="text-xl">{{ store.sidebarOpen ? '✕' : '☰' }}</span>
                </button>

                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
                        {{ store.user?.name?.[0] || 'R' }}
                    </div>
                    <span class="font-medium text-slate-800">{{ store.user?.name || '用户' }}</span>
                </div>

                <div class="flex items-center gap-4">
                    <span class="text-sm text-slate-500">Twilio 短信</span>
                    <span class="text-sm bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full">已连接</span>
                </div>
            </div>
        </header>
    `,
    setup() {
        return { store };
    }
};

// Notifications Toast
const Notifications = {
    template: `
        <div class="fixed bottom-6 right-6 z-50 space-y-2">
            <div v-for="notif in store.notifications" :key="notif.id"
                 :class="{
                    'bg-emerald-500': notif.type === 'error',
                    'bg-red-500': notif.type === 'error',
                    'bg-slate-700': notif.type === 'info'
                 }"
                 class="px-6 py-4 rounded-xl text-white shadow-lg flex items-center gap-3 slide-enter-active">
                <span>{{ notif.type === 'success' ? '✓' : notif.type === 'error' ? '✕' : 'ℹ️' }}</span>
                <span>{{ notif.message }}</span>
            </div>
        </div>
    `,
    setup() {
        return { store };
    }
};

// Navigation helper
const navigate = (page) => {
    currentPage.value = page;
    window.scrollTo(0, 0);
};

const currentPage = ref(localStorage.getItem('token') ? 'dashboard' : 'login');

// Main App
const App = {
    components: { LoginPage, DashboardPage, OrdersPage, NewOrderPage, SuppliersPage, AnalyticsPage, SettingsPage, Sidebar, Header, Notifications },
    template: `
        <div class="min-h-screen bg-slate-100">
            <!-- Login Page -->
            <LoginPage v-if="currentPage === 'login'" />

            <!-- Main App -->
            <div v-else class="min-h-screen">
                <Sidebar :current-page="currentPage" />
                <div class="lg:pl-72">
                    <Header />
                    <main class="pb-24">
                        <transition name="fade" mode="out-in">
                            <DashboardPage v-if="currentPage === 'dashboard'" />
                            <OrdersPage v-if="currentPage === 'orders'" />
                            <NewOrderPage v-if="currentPage === 'newOrder'" />
                            <SuppliersPage v-if="currentPage === 'suppliers'" />
                            <AnalyticsPage v-if="currentPage === 'analytics'" />
                            <SettingsPage v-if="currentPage === 'settings'" />
                        </transition>
                    </main>
                </div>
            </div>

            <!-- Notifications -->
            <Notifications />
        </div>
    `,
    setup() {
        onMounted(() => {
            loadSavedData();

            // Handle window resize
            const handleResize = () => {
                store.sidebarOpen = window.innerWidth > 768;
            };
            window.addEventListener('resize', handleResize);
            handleResize();

            // Initialize sample data
            if (store.suppliers.length === 0) {
                store.suppliers = [
                    { id: 'sup_1', name: '张记肉铺', contact: '张老板', phone: '+14155551234', categories: ['猪肉', '牛肉', '鸡肉'], orders: 45 },
                    { id: 'sup_2', name: '顺达包装', contact: '李经理', phone: '+14155555678', categories: ['餐盒', '打包盒', '袋子'], orders: 32 },
                    { id: 'sup_3', name: '新鲜蔬果', contact: '王姐', phone: '+14155559012', categories: ['葱', '姜', '蒜', '蔬菜'], orders: 58 },
                    { id: 'sup_4', name: '粮油批发', contact: '陈老板', phone: '+14155558888', categories: ['大米', '食用油', '调料'], orders: 23 }
                ];
                localStorage.setItem('suppliers', JSON.stringify(store.suppliers));
            }

            if (store.orders.length === 0) {
                store.orders = [
                    { id: 'ord_1', supplier: '张记肉铺', items: '5斤猪肉,3斤牛肉', status: 'completed', date: '2026-03-07 10:30' },
                    { id: 'ord_2', supplier: '顺达包装', items: '10箱餐盒', status: 'pending', date: '2026-03-07 11:15' },
                    { id: 'ord_3', supplier: '新鲜蔬果', items: '5斤葱,3斤蒜', status: 'completed', date: '2026-03-07 09:00' }
                ];
                localStorage.setItem('orders', JSON.stringify(store.orders));
            }
        });

        return { store, currentPage };
    }
};

createApp(App).mount('#app');
