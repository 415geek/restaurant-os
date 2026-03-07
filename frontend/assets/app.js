const { createApp, ref, reactive, computed, onMounted } = Vue;

const API_BASE = 'http://35.162.253.176:8000';

// Store
const store = reactive({
    user: null,
    token: localStorage.getItem('token'),
    restaurants: [],
    suppliers: [],
    orders: [],
    metrics: null,
    weather: null,
    reviews: []
});

// Auth
function login(phone, password) {
    return new Promise((resolve) => {
        setTimeout(() => {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.phone === phone && u.password === password);
            if (user) {
                store.user = user;
                store.token = 'mock_token_' + Date.now();
                localStorage.setItem('token', store.token);
                localStorage.setItem('user', JSON.stringify(user));
                resolve({ success: true, user });
            } else {
                resolve({ success: false, message: '手机号或密码错误' });
            }
        }, 500);
    });
}

function register(phone, password, name, restaurantName) {
    return new Promise((resolve) => {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.find(u => u.phone === phone)) {
            resolve({ success: false, message: '手机号已注册' });
            return;
        }
        const user = { phone, password, name, restaurantName, createdAt: new Date().toISOString() };
        users.push(user);
        localStorage.setItem('users', JSON.stringify(users));
        store.user = user;
        store.token = 'mock_token_' + Date.now();
        localStorage.setItem('token', store.token);
        resolve({ success: true, user });
    });
}

function logout() {
    store.user = null;
    store.token = null;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// API Calls
async function fetchMetrics() {
    try {
        const res = await fetch(`${API_BASE}/test/daily_summary`, { method: 'POST' });
        const data = await res.json();
        store.metrics = data.result;
    } catch (e) {
        store.metrics = { orders: 156, revenue: 2340.50, rating: 4.7, top_items: ['宫保鸡丁', '麻婆豆腐', '水煮鱼'] };
    }
}

async function fetchWeather() {
    try {
        const res = await fetch(`${API_BASE}/test/weather_check`, { method: 'POST' });
        const data = await res.json();
        store.weather = data.result;
    } catch (e) {
        store.weather = '天气: 晴朗';
    }
}

async function fetchOrders() {
    store.orders = JSON.parse(localStorage.getItem('orders') || '[]');
}

async function fetchSuppliers() {
    store.suppliers = JSON.parse(localStorage.getItem('suppliers') || '[
        {"id":"meat","name":"张记肉铺","contact":"张老板","phone":"+14155551234","categories":["猪肉","牛肉","鸡肉"],"orders":45},
        {"id":"pack","name":"顺达包装","contact":"李经理","phone":"+14155555678","categories":["餐盒","打包盒"],"orders":32},
        {"id":"veg","name":"新鲜蔬果","contact":"王姐","phone":"+14155559012","categories":["葱","姜","蒜","蔬菜"],"orders":58}
    ]');
    localStorage.setItem('suppliers', JSON.stringify(store.suppliers));
}

async function sendOrderSMS(items) {
    const res = await fetch(`${API_BASE}/test/sms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: `订${items}` })
    });
    return await res.json();
}

// Components
const LoginPage = {
    template: `
        <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-400 to-red-500">
            <div class="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
                <div class="text-center mb-8">
                    <div class="text-4xl font-bold text-orange-600 mb-2">Restaurant OS</div>
                    <div class="text-gray-600">您的餐厅，现在可编程</div>
                </div>

                <div class="mb-6">
                    <div class="flex border-b border-gray-200">
                        <button @click="mode='login'" :class="mode==='login'?'border-orange-500 text-orange-500':'text-gray-500'" class="flex-1 pb-2 font-medium">登录</button>
                        <button @click="mode='register'" :class="mode==='register'?'border-orange-500 text-orange-500':'text-gray-500'" class="flex-1 pb-2 font-medium">注册</button>
                    </div>
                </div>

                <form @submit.prevent="handleSubmit">
                    <div v-if="mode==='register'" class="mb-4">
                        <label class="block text-gray-700 text-sm mb-1">餐厅名称</label>
                        <input v-model="form.restaurantName" type="text" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="好味道">
                    </div>

                    <div v-if="mode==='register'" class="mb-4">
                        <label class="block text-gray-700 text-sm mb-1">您的姓名</label>
                        <input v-model="form.name" type="text" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="张老板">
                    </div>

                    <div class="mb-4">
                        <label class="block text-gray-700 text-sm mb-1">手机号</label>
                        <input v-model="form.phone" type="tel" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="+86 138 xxxx xxxx">
                    </div>

                    <div class="mb-6">
                        <label class="block text-gray-700 text-sm mb-1">密码</label>
                        <input v-model="form.password" type="password" required class="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-orange-500" placeholder="•••••••••">
                    </div>

                    <button type="submit" :disabled="loading" class="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-orange-600 hover:to-red-600 transition">
                        {{ loading ? '处理中...' : (mode === 'login' ? '登录' : '注册') }}
                    </button>
                </form>

                <div v-if="error" class="mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                    {{ error }}
                </div>
            </div>
        </div>
    `,
    setup() {
        const mode = ref('login');
        const form = reactive({ phone: '', password: '', name: '', restaurantName: '' });
        const loading = ref(false);
        const error = ref('');

        const handleSubmit = async () => {
            loading.value = true;
            error.value = '';
            let result;
            if (mode.value === 'login') {
                result = await login(form.phone, form.password);
            } else {
                result = await register(form.phone, form.password, form.name, form.restaurantName);
            }
            loading.value = false;
            if (result.success) {
                currentPage.value = 'dashboard';
                await fetchMetrics();
                await fetchSuppliers();
                await fetchOrders();
            } else {
                error.value = result.message;
            }
        };

        return { mode, form, loading, error, handleSubmit };
    }
};

const DashboardPage = {
    template: `
        <div class="p-6">
            <div class="flex justify-between items-center mb-8">
                <h1 class="text-2xl font-bold">欢迎回来，{{ store.user?.name || '老板' }}</h1>
                <button @click="logout()" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-gray-700">退出登录</button>
            </div>

            <!-- Weather Alert -->
            <div class="mb-6 p-4 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-white">
                <div class="flex items-center justify-between">
                    <div>
                        <div class="text-lg font-medium">今日天气</div>
                        <div class="text-sm opacity-90">{{ store.weather || '晴朗 72°F' }}</div>
                    </div>
                    <div class="text-4xl">☀️</div>
                </div>
            </div>

            <!-- Stats Cards -->
            <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="bg-white p-6 rounded-xl shadow-sm">
                    <div class="text-gray-500 text-sm mb-1">今日订单</div>
                    <div class="text-3xl font-bold text-orange-600">{{ store.metrics?.orders || 0 }}</div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-sm">
                    <div class="text-gray-500 text-sm mb-1">今日营收</div>
                    <div class="text-3xl font-bold text-green-600">\${{ (store.metrics?.revenue || 0).toFixed(2) }}</div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-sm">
                    <div class="text-gray-500 text-sm mb-1">评分</div>
                    <div class="text-3xl font-bold text-yellow-600">{{ store.metrics?.rating || 0 }}/5</div>
                </div>
                <div class="bg-white p-6 rounded-xl shadow-sm">
                    <div class="text-gray-500 text-sm mb-1">待处理</div>
                    <div class="text-3xl font-bold text-blue-600">{{ store.orders.filter(o=>o.status==='pending').length }}</div>
                </div>
            </div>

            <!-- Quick Actions -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <button @click="currentPage='orders'" class="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition text-left">
                    <div class="text-2xl mb-2">📦</div>
                    <div class="font-medium">供应商管理</div>
                    <div class="text-sm text-gray-500">{{ store.suppliers?.length || 0 }} 家供应商</div>
                </button>
                <button @click="currentPage='newOrder'" class="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition text-left">
                    <div class="text-2xl mb-2">📝</div>
                    <div class="font-medium">新建订单</div>
                    <div class="text-sm text-gray-500">快速下单给供应商</div>
                </button>
                <button @click="currentPage='analytics'" class="p-6 bg-white rounded-xl shadow-sm hover:shadow-md transition text-left">
                    <div class="text-2xl mb-2">📊</div>
                    <div class="font-medium">数据统计</div>
                    <div class="text-sm text-gray-500">查看详细报表</div>
                </button>
            </div>

            <!-- Recent Orders -->
            <div class="bg-white rounded-xl shadow-sm p-6">
                <div class="flex justify-between items-center mb-4">
                    <h2 class="text-lg font-bold">最近订单</h2>
                    <button @click="currentPage='orders'" class="text-orange-600 hover:text-orange-700">查看全部 →</button>
                </div>
                <div v-if="store.orders.length===0" class="text-center py-8 text-gray-500">暂无订单</div>
                <div v-else class="space-y-3">
                    <div v-for="order in store.orders.slice(0,5)" :key="order.id" class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div>
                            <div class="font-medium">{{ order.items }}</div>
                            <div class="text-sm text-gray-500">{{ order.date }}</div>
                        </div>
                        <span :class="{
                            'bg-yellow-100 text-yellow-700': order.status==='pending',
                            'bg-green-100 text-green-700': order.status==='completed',
                            'bg-red-100 text-red-700': order.status==='cancelled'
                        }" class="px-3 py-1 rounded-full text-sm">
                            {{ order.status==='pending'?'待处理':order.status==='completed'?'已完成':'已取消' }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    `,
    setup() {
        return { store };
    }
};

const SuppliersPage = {
    template: `
        <div class="p-6">
            <div class="flex justify-between items-center mb-8">
                <button @click="currentPage='dashboard'" class="text-gray-600 hover:text-gray-800">← 返回</button>
                <h1 class="text-2xl font-bold">供应商管理</h1>
                <button @click="showAddModal=true" class="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">+ 添加供应商</button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div v-for="sup in store.suppliers" :key="sup.id" class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition">
                    <div class="flex items-start justify-between mb-4">
                        <h3 class="text-lg font-bold">{{ sup.name }}</h3>
                        <span class="text-sm bg-gray-100 px-2 py-1 rounded">{{ sup.orders || 0 }} 单</span>
                    </div>
                    <div class="space-y-2 text-sm text-gray-600">
                        <div>👤 {{ sup.contact }}</div>
                        <div>📞 {{ sup.phone }}</div>
                    </div>
                    <div class="mt-4 pt-4 border-t">
                        <div class="text-sm text-gray-500 mb-2">供应品类</div>
                        <div class="flex flex-wrap gap-2">
                            <span v-for="cat in sup.categories" :key="cat" class="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs">{{ cat }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Add Supplier Modal -->
            <div v-if="showAddModal" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div class="bg-white p-6 rounded-xl w-full max-w-md">
                    <h3 class="text-lg font-bold mb-4">添加供应商</h3>
                    <form @submit.prevent="addSupplier">
                        <input v-model="newSup.name" placeholder="名称" required class="w-full mb-3 px-4 py-2 border rounded-lg">
                        <input v-model="newSup.contact" placeholder="联系人" required class="w-full mb-3 px-4 py-2 border rounded-lg">
                        <input v-model="newSup.phone" placeholder="电话" required class="w-full mb-3 px-4 py-2 border rounded-lg">
                        <input v-model="newSup.categories" placeholder="品类(逗号分隔)" required class="w-full mb-4 px-4 py-2 border rounded-lg">
                        <div class="flex gap-3">
                            <button type="button" @click="showAddModal=false" class="flex-1 py-2 border rounded-lg">取消</button>
                            <button type="submit" class="flex-1 py-2 bg-orange-600 text-white rounded-lg">添加</button>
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
            showAddModal.value = false;
            Object.assign(newSup, { name: '', contact: '', phone: '', categories: '' });
        };

        return { store, showAddModal, newSup, addSupplier };
    }
};

const OrdersPage = {
    template: `
        <div class="p-6">
            <div class="flex justify-between items-center mb-8">
                <button @click="currentPage='dashboard'" class="text-gray-600 hover:text-gray-800">← 返回</button>
                <h1 class="text-2xl font-bold">订单管理</h1>
            </div>

            <!-- Order Status Tabs -->
            <div class="flex gap-4 mb-6">
                <button @click="filter='all'" :class="filter==='all'?'bg-orange-600 text-white':'bg-gray-100'" class="px-4 py-2 rounded-lg">全部</button>
                <button @click="filter='pending'" :class="filter==='pending'?'bg-orange-600 text-white':'bg-gray-100'" class="px-4 py-2 rounded-lg">待处理</button>
                <button @click="filter='completed'" :class="filter==='completed'?'bg-orange-600 text-white':'bg-gray-100'" class="px-4 py-2 rounded-lg">已完成</button>
            </div>

            <div class="bg-white rounded-xl shadow-sm">
                <div v-if="filteredOrders.length===0" class="text-center py-12 text-gray-500">暂无订单</div>
                <div v-else class="divide-y">
                    <div v-for="order in filteredOrders" :key="order.id" class="p-6">
                        <div class="flex justify-between items-start">
                            <div>
                                <div class="font-medium text-lg">{{ order.items }}</div>
                                <div class="text-gray-500 text-sm mt-1">供应商: {{ order.supplier }}</div>
                                <div class="text-gray-400 text-sm">{{ order.date }}</div>
                            </div>
                            <div class="text-right">
                                <span :class="{
                                    'bg-yellow-100 text-yellow-700': order.status==='pending',
                                    'bg-green-100 text-green-700': order.status==='completed',
                                    'bg-red-100 text-red-700': order.status==='cancelled'
                                }" class="px-3 py-1 rounded-full text-sm mb-2 inline-block">
                                    {{ order.status==='pending'?'待处理':order.status==='completed'?'已完成':'已取消' }}
                                </span>
                                <div v-if="order.status==='pending'" class="space-y-2">
                                    <button @click="updateStatus(order.id, 'completed')" class="px-3 py-1 bg-green-600 text-white rounded text-sm">完成</button>
                                    <button @click="updateStatus(order.id, 'cancelled')" class="px-3 py-1 bg-red-600 text-white rounded text-sm">取消</button>
                                </div>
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

        const updateStatus = (id, status) => {
            const order = store.orders.find(o => o.id === id);
            if (order) order.status = status;
            localStorage.setItem('orders', JSON.stringify(store.orders));
        };

        return { store, filter, filteredOrders, updateStatus };
    }
};

const NewOrderPage = {
    template: `
        <div class="p-6">
            <button @click="currentPage='dashboard'" class="text-gray-600 hover:text-gray-800 mb-6">← 返回</button>
            <h1 class="text-2xl font-bold mb-8">新建采购订单</h1>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div class="bg-white rounded-xl shadow-sm p-6">
                    <h2 class="text-lg font-bold mb-4">选择供应商</h2>
                    <div class="space-y-3">
                        <div v-for="sup in store.suppliers" :key="sup.id"
                             @click="selectSupplier(sup)"
                             :class="selectedSupplier?.id===sup.id?'border-orange-500 bg-orange-50':'border-gray-200'"
                             class="p-4 border-2 rounded-lg cursor-pointer hover:border-orange-300 transition">
                            <div class="font-medium">{{ sup.name }}</div>
                            <div class="text-sm text-gray-500">{{ sup.contact }} · {{ sup.phone }}</div>
                            <div class="flex gap-1 mt-2 flex-wrap">
                                <span v-for="cat in sup.categories" :key="cat" class="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{{ cat }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-xl shadow-sm p-6">
                    <h2 class="text-lg font-bold mb-4">订单内容</h2>
                    <form @submit.prevent="submitOrder">
                        <div class="mb-4">
                            <label class="block text-gray-700 text-sm mb-1">采购项目</label>
                            <div v-for="(item, index) in items" :key="index" class="flex gap-2 mb-2">
                                <input v-model="item.name" placeholder="品名" required class="flex-1 px-3 py-2 border rounded-lg">
                                <input v-model="item.qty" type="number" placeholder="数量" required class="w-24 px-3 py-2 border rounded-lg">
                                <input v-model="item.unit" placeholder="单位" required class="w-20 px-3 py-2 border rounded-lg">
                                <button type="button" @click="items.splice(index,1)" class="px-3 text-red-500">✕</button>
                            </div>
                            <button type="button" @click="items.push({name:'', qty:1, unit:'件'})" class="text-orange-600 text-sm">+ 添加项目</button>
                        </div>

                        <button type="submit" :disabled="!selectedSupplier || items.every(i=>!i.name)" class="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 rounded-lg font-medium hover:from-orange-600">
                            提交订单
                        </button>
                    </form>
                </div>
            </div>
        </div>
    `,
    setup() {
        const selectedSupplier = ref(null);
        const items = ref([{ name: '', qty: 1, unit: '件' }]);

        const selectSupplier = (sup) => {
            selectedSupplier.value = sup;
        };

        const submitOrder = async () => {
            const orderText = items.map(i => `${i.qty}${i.unit}${i.name}`).join(',');
            const order = {
                id: 'ord_' + Date.now(),
                supplier: selectedSupplier.value.name,
                items: orderText,
                status: 'pending',
                date: new Date().toLocaleString()
            };
            store.orders.unshift(order);
            localStorage.setItem('orders', JSON.stringify(store.orders));

            alert(`订单已提交: ${orderText}`);
            selectedSupplier.value = null;
            items.value = [{ name: '', qty: 1, unit: '件' }];
            currentPage.value = 'orders';
        };

        return { store, selectedSupplier, items, selectSupplier, submitOrder };
    }
};

const AnalyticsPage = {
    template: `
        <div class="p-6">
            <div class="flex justify-between items-center mb-8">
                <button @click="currentPage='dashboard'" class="text-gray-600 hover:text-gray-800">← 返回</button>
                <h1 class="text-2xl font-bold">数据统计</h1>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-white rounded-xl shadow-sm p-6">
                    <h2 class="text-lg font-bold mb-4">营业概览</h2>
                    <div class="space-y-4">
                        <div class="flex justify-between">
                            <span class="text-gray-600">今日订单</span>
                            <span class="font-bold">{{ store.metrics?.orders || 0 }} 单</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">今日营收</span>
                            <span class="font-bold text-green-600">\${{ (store.metrics?.revenue || 0).toFixed(2) }}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">平均客单价</span>
                            <span class="font-bold">\${{ ((store.metrics?.revenue || 0) / (store.metrics?.orders || 1)).toFixed(2) }}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-gray-600">客户评分</span>
                            <span class="font-bold text-yellow-600">{{ store.metrics?.rating || 0 }}/5</span>
                        </div>
                    </div>
                </div>

                <div class="bg-white rounded-xl shadow-sm p-6">
                    <h2 class="text-lg font-bold mb-4">热销TOP3</h2>
                    <div class="space-y-3">
                        <div v-for="(item, index) in (store.metrics?.top_items || [])" :key="index" class="flex items-center gap-3">
                            <span class="bg-orange-500 text-white w-8 h-8 rounded-full flex items-center justify-center font-bold">{{ index + 1 }}</span>
                            <span class="flex-1">{{ item }}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div class="mt-6 bg-white rounded-xl shadow-sm p-6">
                <h2 class="text-lg font-bold mb-4">供应商统计</h2>
                <div class="overflow-x-auto">
                    <table class="w-full">
                        <thead>
                            <tr class="text-left text-gray-500">
                                <th class="pb-3">供应商</th>
                                <th class="pb-3">联系人</th>
                                <th class="pb-3">订单数</th>
                                <th class="pb-3">品类</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="sup in store.suppliers" :key="sup.id" class="border-t">
                                <td class="py-3">{{ sup.name }}</td>
                                <td class="py-3">{{ sup.contact }}</td>
                                <td class="py-3">{{ sup.orders || 0 }}</td>
                                <td class="py-3">{{ sup.categories?.join(', ') || '-' }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `,
    setup() {
        onMounted(async () => {
            await fetchMetrics();
        });
        return { store };
    }
};

// Main App
const App = {
    template: `
        <div class="min-h-screen bg-gray-50">
            <!-- Login Page -->
            <LoginPage v-if="currentPage==='login'" />

            <!-- Main App -->
            <div v-else class="min-h-screen">
                <!-- Header -->
                <header class="bg-white shadow-sm">
                    <div class="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
                        <div class="flex items-center gap-3">
                            <div class="text-2xl">🍽️</div>
                            <span class="text-xl font-bold text-orange-600">Restaurant OS</span>
                        </div>
                        <nav class="flex gap-6">
                            <button @click="currentPage='dashboard'" :class="currentPage==='dashboard'?'text-orange-600':''" class="hover:text-orange-600">首页</button>
                            <button @click="currentPage='orders'" :class="currentPage==='orders'?'text-orange-600':''" class="hover:text-orange-600">订单</button>
                            <button @click="currentPage='analytics'" :class="currentPage==='analytics'?'text-orange-600':''" class="hover:text-orange-600">数据</button>
                        </nav>
                    </div>
                </header>

                <!-- Content -->
                <main class="max-w-7xl mx-auto">
                    <DashboardPage v-if="currentPage==='dashboard'" />
                    <SuppliersPage v-if="currentPage==='suppliers'" />
                    <OrdersPage v-if="currentPage==='orders'" />
                    <NewOrderPage v-if="currentPage==='newOrder'" />
                    <AnalyticsPage v-if="currentPage==='analytics'" />
                </main>
            </div>

            <!-- SMS Notification Toast -->
            <div v-if="notification" class="fixed bottom-6 right-6 bg-gray-800 text-white px-6 py-3 rounded-lg shadow-lg">
                {{ notification }}
            </div>
        </div>
    `,
    setup() {
        const currentPage = ref(localStorage.getItem('token') ? 'dashboard' : 'login');
        const notification = ref('');

        // Check token on mount
        onMounted(() => {
            if (localStorage.getItem('token')) {
                const user = JSON.parse(localStorage.getItem('user'));
                store.user = user;
            }
            fetchWeather();
            if (currentPage.value === 'dashboard') {
                fetchMetrics();
                fetchSuppliers();
                fetchOrders();
            }
        });

        return { currentPage, notification, store };
    }
};

createApp(App).mount('#app');
