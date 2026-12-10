  /* =========================================================
    FLUXO SOLO — LÓGICA ENTERPRISE, PDV, BI & SESSÃO (app.js)
    ========================================================= */

  const STORAGE_KEYS = {
    USERS: 'fluxosolo_users_v1',
    SESSION: 'fluxosolo_session_v1',
    DATA: 'fluxosolo_store_data_v1'
  };

  const DEFAULT_CATEGORIES = [
    'Varejo & Moda',
    'Alimentos & Bebidas',
    'Eletrônicos & Acessórios',
    'Serviços & Consultoria',
    'Saúde & Beleza',
    'Casa & Construção',
    'Assinaturas/Recorrência',
    'Outros'
  ];

  let authMode = 'login';
  let currentRoute = 'dashboard';
  let dashboardPeriod = 'month';
  let cart = [];
  let charts = {};

  // Inicializar Dados Seed se não existirem
  function initSeedData() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      const demoUsers = [
        {
          id: 'usr-demo',
          name: 'João Silva',
          email: 'joao@fluxosolo.com',
          password: '123456',
          storeName: 'Fluxo Concept Store',
          avatar: ''
        }
      ];
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(demoUsers));
    }

    if (!localStorage.getItem(STORAGE_KEYS.DATA)) {
      const seedData = {
        categories: [...DEFAULT_CATEGORIES],
        products: [
          { id: 'p1', sku: 'MOD-101', name: 'Jaqueta Corta-Vento Urban', category: 'Varejo & Moda', cost: 95.00, price: 229.90, stock: 18, minStock: 5, image: '' },
          { id: 'p2', sku: 'ELE-204', name: 'Fone Bluetooth ANC Pro', category: 'Eletrônicos & Acessórios', cost: 140.00, price: 349.00, stock: 4, minStock: 6, image: '' },
          { id: 'p3', sku: 'ALI-305', name: 'Café Especial Torra Média 500g', category: 'Alimentos & Bebidas', cost: 22.00, price: 54.90, stock: 32, minStock: 10, image: '' },
          { id: 'p4', sku: 'SRV-401', name: 'Consultoria Estratégica Mensal', category: 'Serviços & Consultoria', cost: 150.00, price: 890.00, stock: 99, minStock: 2, image: '' },
          { id: 'p5', sku: 'SAU-502', name: 'Kit Skincare Sérum Vitamina C', category: 'Saúde & Beleza', cost: 48.00, price: 139.00, stock: 3, minStock: 5, image: '' },
          { id: 'p6', sku: 'ASS-601', name: 'Clube VIP Assinatura Mensal', category: 'Assinaturas/Recorrência', cost: 15.00, price: 79.90, stock: 100, minStock: 5, image: '' }
        ],
        customers: [
          { id: 'c1', name: 'Mariana Costa', phone: '(11) 99876-5432', email: 'mariana.costa@email.com', totalSpent: 1248.80, ordersCount: 4 },
          { id: 'c2', name: 'Lucas Ferreira', phone: '(21) 98765-1122', email: 'lucas.ferreira@email.com', totalSpent: 698.00, ordersCount: 2 },
          { id: 'c3', name: 'Beatriz Almeida', phone: '(31) 99123-4455', email: 'bia.almeida@email.com', totalSpent: 2150.00, ordersCount: 5 }
        ],
        sales: [
          { id: 's1', date: new Date().toISOString(), customerName: 'Mariana Costa', items: [{ productId: 'p1', name: 'Jaqueta Corta-Vento Urban', category: 'Varejo & Moda', qty: 2, price: 229.90, cost: 95.00 }], discount: 10, total: 449.80, profit: 259.80, payment: 'PIX' },
          { id: 's2', date: new Date().toISOString(), customerName: 'Lucas Ferreira', items: [{ productId: 'p2', name: 'Fone Bluetooth ANC Pro', category: 'Eletrônicos & Acessórios', qty: 1, price: 349.00, cost: 140.00 }], discount: 0, total: 349.00, profit: 209.00, payment: 'Cartão de Crédito' },
          { id: 's3', date: new Date().toISOString(), customerName: 'Beatriz Almeida', items: [{ productId: 'p4', name: 'Consultoria Estratégica Mensal', category: 'Serviços & Consultoria', qty: 1, price: 890.00, cost: 150.00 }], discount: 0, total: 890.00, profit: 740.00, payment: 'PIX' },
          { id: 's4', date: new Date().toISOString(), customerName: 'Consumidor Final', items: [{ productId: 'p3', name: 'Café Especial Torra Média 500g', category: 'Alimentos & Bebidas', qty: 4, price: 54.90, cost: 22.00 }], discount: 0, total: 219.60, profit: 131.60, payment: 'Cartão de Débito' },
          { id: 's5', date: new Date().toISOString(), customerName: 'Mariana Costa', items: [{ productId: 'p5', name: 'Kit Skincare Sérum Vitamina C', category: 'Saúde & Beleza', qty: 2, price: 139.00, cost: 48.00 }], discount: 0, total: 278.00, profit: 182.00, payment: 'Dinheiro' }
        ],
        finance: [
          { id: 'f1', desc: 'Venda Balcão & Online Consolidado', type: 'receivable', amount: 2186.40, due: '2026-12-10', status: 'Pago' },
          { id: 'f2', desc: 'Fornecedor Têxtil & Malhas', type: 'payable', amount: 640.00, due: '2026-12-15', status: 'Pendente' },
          { id: 'f3', desc: 'Fatura Corporativa Cliente B2B', type: 'receivable', amount: 1450.00, due: '2026-12-18', status: 'Pendente' },
          { id: 'f4', desc: 'Internet Fibra & Cloud ERP', type: 'payable', amount: 189.90, due: '2026-12-05', status: 'Atrasado' }
        ]
      };
      localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(seedData));
    }
  }

  function getStoreData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.DATA));
  }

  function saveStoreData(data) {
    localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data));
  }

  function getSessionUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSION) || sessionStorage.getItem(STORAGE_KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  }

  function formatBRL(value) {
    return Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function getInitials(name) {
    if (!name) return 'US';
    const parts = name.trim().split(' ');
    return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function showToast(msg, type = 'success') {
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    const colors = type === 'error' ? 'bg-rose-600 text-white' : 'bg-slate-900 text-white border border-slate-700';
    el.className = `${colors} px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center gap-2 transition-all duration-300`;
    el.innerHTML = `<span>${type === 'error' ? '⚠️' : '✅'}</span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  // =========================================================
  // AUTENTICAÇÃO & PROTEÇÃO DE ROTAS
  // =========================================================
  function switchAuthTab(mode) {
    authMode = mode;
    const isReg = mode === 'register';
    document.getElementById('tab-login').className = isReg
      ? 'py-2.5 text-sm font-semibold rounded-lg text-slate-500 hover:text-slate-800 transition'
      : 'py-2.5 text-sm font-semibold rounded-lg bg-white text-slate-900 shadow-sm transition';
    document.getElementById('tab-register').className = isReg
      ? 'py-2.5 text-sm font-semibold rounded-lg bg-white text-slate-900 shadow-sm transition'
      : 'py-2.5 text-sm font-semibold rounded-lg text-slate-500 hover:text-slate-800 transition';

    document.getElementById('register-name-group').classList.toggle('hidden', !isReg);
    document.getElementById('register-store-group').classList.toggle('hidden', !isReg);
    document.getElementById('forgot-btn').classList.toggle('hidden', isReg);
    document.getElementById('auth-title').textContent = isReg ? 'Crie sua conta Enterprise' : 'Bem-vindo de volta';
    document.getElementById('auth-subtitle').textContent = isReg ? 'Configure sua loja multi-categorias em segundos.' : 'Acesse sua conta para gerenciar sua loja.';
    document.getElementById('auth-submit-btn').textContent = isReg ? 'Criar Conta e Acessar' : 'Entrar no Painel';
    document.getElementById('auth-alert').classList.add('hidden');
  }

  function togglePasswordVisibility(inputId) {
    const inp = document.getElementById(inputId);
    inp.type = inp.type === 'password' ? 'text' : 'password';
  }

  function showAuthAlert(msg, isError = true) {
    const box = document.getElementById('auth-alert');
    box.textContent = msg;
    box.className = `mb-4 p-3.5 rounded-xl text-xs font-medium border ${
      isError ? 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
    }`;
    box.classList.remove('hidden');
  }

  function fillDemoCredentials() {
    switchAuthTab('login');
    document.getElementById('auth-email').value = 'joao@fluxosolo.com';
    document.getElementById('auth-password').value = '123456';
    showAuthAlert('Credenciais de demonstração preenchidas! Clique em "Entrar no Painel".', false);
  }

  function handleForgotPassword() {
    const email = document.getElementById('auth-email').value.trim();
    if (!email) {
      showAuthAlert('Digite seu e-mail acima para enviarmos o link de recuperação.');
      return;
    }
    showAuthAlert(`Um link de redefinição de senha foi enviado para ${email}.`, false);
  }

  function handleAuthSubmit(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim().toLowerCase();
    const password = document.getElementById('auth-password').value;
    const remember = document.getElementById('auth-remember').checked;
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');

    if (authMode === 'register') {
      const name = document.getElementById('auth-name').value.trim();
      const storeName = document.getElementById('auth-store').value.trim() || `Loja de ${name.split(' ')[0]}`;
      if (!name || name.length < 2) {
        showAuthAlert('Informe seu nome completo para concluir o cadastro.');
        return;
      }
      if (password.length < 6) {
        showAuthAlert('A senha deve ter no mínimo 6 caracteres.');
        return;
      }
      if (users.some(u => u.email === email)) {
        showAuthAlert('Este e-mail já está cadastrado. Faça login na aba "Entrar".');
        return;
      }
      const newUser = { id: 'usr-' + Date.now(), name, email, password, storeName, avatar: '' };
      users.push(newUser);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
      startUserSession(newUser, remember);
    } else {
      const found = users.find(u => u.email === email && u.password === password);
      if (!found) {
        showAuthAlert('E-mail ou senha inválidos. Use "Preencher Demo" ou crie uma nova conta.');
        return;
      }
      startUserSession(found, remember);
    }
  }

  function handleGoogleLogin() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    let googleUser = users.find(u => u.email === 'ana.google@fluxosolo.com');
    if (!googleUser) {
      googleUser = {
        id: 'usr-google',
        name: 'Ana Paula Mendes',
        email: 'ana.google@fluxosolo.com',
        password: 'google-oauth-token',
        storeName: 'Atelier & Boutique Ana',
        avatar: ''
      };
      users.push(googleUser);
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    startUserSession(googleUser, true);
  }

  function startUserSession(user, remember) {
    const storage = remember ? localStorage : sessionStorage;
    storage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    checkAuthRoute();
    showToast(`Bem-vindo(a), ${user.name}!`);
  }

  function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    document.getElementById('account-dropdown').classList.add('hidden');
    toggleMobileDrawer(false);
    checkAuthRoute();
    showToast('Sessão encerrada com segurança.');
  }

  function checkAuthRoute() {
    const user = getSessionUser();
    const authView = document.getElementById('auth-view');
    const appView = document.getElementById('app-view');

    if (!user) {
      authView.classList.remove('hidden');
      appView.classList.add('hidden');
      return;
    }

    authView.classList.add('hidden');
    appView.classList.remove('hidden');
    syncUserUI(user);
    renderNavigation();
    navigate(currentRoute);
  }

  function syncUserUI(user) {
    const firstName = user.name.split(' ')[0];
    const greetingText = `Olá, ${user.name}`;
    const initials = getInitials(user.name);

    document.getElementById('top-greeting').textContent = greetingText;
    document.getElementById('drawer-greeting').textContent = greetingText;
    document.getElementById('header-fullname').textContent = user.name;
    document.getElementById('header-email').textContent = user.email;
    document.getElementById('drawer-fullname').textContent = user.name;
    document.getElementById('drawer-email').textContent = user.email;

    const storeLabel = user.storeName || `Loja de ${firstName}`;
    document.getElementById('sidebar-store-name').textContent = storeLabel;
    document.getElementById('mobile-store-badge').textContent = storeLabel;
    document.getElementById('dropdown-store').textContent = storeLabel;

    const avatarEls = ['header-avatar', 'drawer-avatar', 'modal-avatar-preview'];
    avatarEls.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (user.avatar) {
        el.innerHTML = `<img src="${user.avatar}" alt="${user.name}" class="w-full h-full object-cover" onerror="this.parentElement.textContent='${initials}'" />`;
      } else {
        el.textContent = initials;
      }
    });
  }

  // =========================================================
  // NAVEGAÇÃO & MENUS
  // =========================================================
  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard & Gráficos', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: 'pdv', label: 'Frente de Caixa (PDV)', icon: 'M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z' },
    { id: 'products', label: 'Produtos & Categorias', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
    { id: 'customers', label: 'Clientes & WhatsApp', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
    { id: 'finance', label: 'Financeiro & Contas', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
  ];

  function renderNavigation() {
    const desktopNav = document.getElementById('desktop-nav-links');
    const mobileNav = document.getElementById('mobile-nav-links');

    const html = NAV_ITEMS.map(item => {
      const active = currentRoute === item.id;
      return `
        <button onclick="navigate('${item.id}'); toggleMobileDrawer(false);" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
          active ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25' : 'text-slate-400 hover:text-white hover:bg-white/5'
        }">
          <svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="${item.icon}"/></svg>
          <span>${item.label}</span>
        </button>
      `;
    }).join('');

    desktopNav.innerHTML = html;
    mobileNav.innerHTML = html;
  }

  function navigate(route) {
    currentRoute = route;
    renderNavigation();

    ['dashboard', 'pdv', 'products', 'customers', 'finance'].forEach(v => {
      document.getElementById(`view-${v}`).classList.toggle('hidden', v !== route);
    });

    populateCategorySelects();

    if (route === 'dashboard') renderDashboard();
    if (route === 'pdv') { renderPDVCatalog(); populateCustomerSelect(); renderCart(); }
    if (route === 'products') renderProductsTable();
    if (route === 'customers') renderCustomersGrid();
    if (route === 'finance') renderFinanceView();
  }

  function toggleMobileDrawer(open) {
    const drawer = document.getElementById('mobile-drawer');
    const overlay = document.getElementById('mobile-drawer-overlay');
    if (open) {
      overlay.classList.remove('hidden');
      drawer.classList.remove('-translate-x-full');
    } else {
      overlay.classList.add('hidden');
      drawer.classList.add('-translate-x-full');
    }
  }

  function toggleAccountMenu() {
    document.getElementById('account-dropdown').classList.toggle('hidden');
  }

  // =========================================================
  // PERFIL & CONFIGURAÇÕES
  // =========================================================
  function openProfileModal(tab) {
    const user = getSessionUser();
    if (!user) return;
    document.getElementById('profile-modal-title').textContent = tab === 'store' ? 'Configurações da Loja' : 'Meu Perfil';
    document.getElementById('prof-name').value = user.name;
    document.getElementById('prof-store').value = user.storeName || '';
    document.getElementById('prof-avatar').value = user.avatar || '';
    document.getElementById('prof-password').value = '';
    openModal('modal-profile');
  }

  function saveProfileSettings(e) {
    e.preventDefault();
    const user = getSessionUser();
    if (!user) return;

    user.name = document.getElementById('prof-name').value.trim();
    user.storeName = document.getElementById('prof-store').value.trim();
    user.avatar = document.getElementById('prof-avatar').value.trim();
    const newPass = document.getElementById('prof-password').value;
    if (newPass && newPass.length >= 6) user.password = newPass;

    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]');
    const idx = users.findIndex(u => u.id === user.id);
    if (idx !== -1) users[idx] = user;
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    if (localStorage.getItem(STORAGE_KEYS.SESSION)) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    } else {
      sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    }

    syncUserUI(user);
    closeModal('modal-profile');
    showToast('Perfil e dados da loja atualizados!');
  }

  function openModal(id) {
    const el = document.getElementById(id);
    el.classList.remove('hidden');
    el.classList.add('flex');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    el.classList.add('hidden');
    el.classList.remove('flex');
  }

  // =========================================================
  // DASHBOARD & GRÁFICOS INTERATIVOS
  // =========================================================
  function setDashboardPeriod(period) {
    dashboardPeriod = period;
    document.querySelectorAll('.period-btn').forEach(btn => {
      const active = btn.dataset.period === period;
      btn.className = active
        ? 'period-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-600 text-white shadow-xs'
        : 'period-btn px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900';
    });
    renderDashboard();
  }

  function renderDashboard() {
    const data = getStoreData();
    const multipliers = { today: 0.35, '7d': 0.75, month: 1, year: 8.5 };
    const mult = multipliers[dashboardPeriod] || 1;

    const baseRevenue = data.sales.reduce((acc, s) => acc + s.total, 0);
    const baseProfit = data.sales.reduce((acc, s) => acc + s.profit, 0);
    const revenue = baseRevenue * mult;
    const profit = baseProfit * mult;
    const salesCount = Math.max(1, Math.round(data.sales.length * mult));
    const ticket = revenue / salesCount;
    const marginPct = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : '0.0';
    const lowStockCount = data.products.filter(p => p.stock <= p.minStock).length;

    document.getElementById('kpi-revenue').textContent = formatBRL(revenue);
    document.getElementById('kpi-profit').textContent = formatBRL(profit);
    document.getElementById('kpi-margin-badge').textContent = `Margem líquida: ${marginPct}%`;
    document.getElementById('kpi-ticket').textContent = formatBRL(ticket);
    document.getElementById('kpi-sales-count').textContent = salesCount;
    document.getElementById('kpi-low-stock').textContent = lowStockCount;

    renderCharts(data, mult);
  }

  function renderCharts(data, mult) {
    Object.values(charts).forEach(c => c && c.destroy());

    // 1. Receitas vs Despesas
    const labelsMap = {
      today: ['09h', '11h', '13h', '15h', '17h', '19h'],
      '7d': ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'],
      month: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'],
      year: ['Jan', 'Mar', 'Mai', 'Jul', 'Set', 'Nov']
    };
    const labels = labelsMap[dashboardPeriod];
    const revSeries = labels.map((_, i) => Math.round((420 + i * 190) * mult));
    const expSeries = labels.map((_, i) => Math.round((210 + i * 85) * mult));

    charts.revExp = new Chart(document.getElementById('chart-revenue-expense'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Receitas (R$)',
            data: revSeries,
            borderColor: '#7c3aed',
            backgroundColor: 'rgba(124, 58, 237, 0.12)',
            fill: true,
            tension: 0.35,
            borderWidth: 2.5
          },
          {
            label: 'Despesas (R$)',
            data: expSeries,
            borderColor: '#f43f5e',
            backgroundColor: 'rgba(244, 63, 94, 0.08)',
            fill: true,
            tension: 0.35,
            borderWidth: 2
          }
        ]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'top' } } }
    });

    // 2. Donut por Categoria
    const catTotals = {};
    data.sales.forEach(s => {
      s.items.forEach(it => {
        catTotals[it.category] = (catTotals[it.category] || 0) + (it.price * it.qty * mult);
      });
    });
    const catLabels = Object.keys(catTotals);
    const catValues = Object.values(catTotals).map(v => Math.round(v));

    charts.categories = new Chart(document.getElementById('chart-categories'), {
      type: 'doughnut',
      data: {
        labels: catLabels,
        datasets: [{
          data: catValues,
          backgroundColor: ['#7c3aed', '#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#6366f1', '#14b8a6'],
          borderWidth: 0
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, cutout: '66%', plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } } }
    });

    // 3A. Top Produtos
    const prodCounts = {};
    data.sales.forEach(s => s.items.forEach(it => {
      prodCounts[it.name] = (prodCounts[it.name] || 0) + Math.max(1, Math.round(it.qty * mult));
    }));
    const topSorted = Object.entries(prodCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    charts.topProducts = new Chart(document.getElementById('chart-top-products'), {
      type: 'bar',
      data: {
        labels: topSorted.map(x => x[0].length > 22 ? x[0].slice(0, 22) + '…' : x[0]),
        datasets: [{
          label: 'Unidades Vendidas',
          data: topSorted.map(x => x[1]),
          backgroundColor: '#7c3aed',
          borderRadius: 8
        }]
      },
      options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });

    // 3B. Meios de Pagamento
    const payTotals = {};
    data.sales.forEach(s => {
      payTotals[s.payment] = (payTotals[s.payment] || 0) + Math.round(s.total * mult);
    });

    charts.payments = new Chart(document.getElementById('chart-payments'), {
      type: 'bar',
      data: {
        labels: Object.keys(payTotals),
        datasets: [{
          label: 'Volume (R$)',
          data: Object.values(payTotals),
          backgroundColor: ['#10b981', '#6366f1', '#3b82f6', '#f59e0b', '#8b5cf6'],
          borderRadius: 8
        }]
      },
      options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
  }

  // =========================================================
  // PRODUTOS & CATEGORIAS
  // =========================================================
  function populateCategorySelects() {
    const data = getStoreData();
    const opts = data.categories.map(c => `<option value="${c}">${c}</option>`).join('');
    ['pdv-category-filter', 'prod-category-filter'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = `<option value="ALL">Todas as Categorias</option>${opts}`;
    });
    const prodCat = document.getElementById('prod-category');
    if (prodCat) prodCat.innerHTML = opts;
  }

  function openCategoryModal() {
    document.getElementById('new-category-name').value = '';
    openModal('modal-category');
  }

  function saveCategory(e) {
    e.preventDefault();
    const name = document.getElementById('new-category-name').value.trim();
    if (!name) return;
    const data = getStoreData();
    if (!data.categories.includes(name)) {
      data.categories.push(name);
      saveStoreData(data);
      populateCategorySelects();
      showToast(`Categoria "${name}" adicionada!`);
    }
    closeModal('modal-category');
  }

  function openProductModal(productId = null) {
    populateCategorySelects();
    const data = getStoreData();
    if (productId) {
      const p = data.products.find(x => x.id === productId);
      document.getElementById('product-modal-title').textContent = 'Editar Produto / Serviço';
      document.getElementById('prod-id').value = p.id;
      document.getElementById('prod-name').value = p.name;
      document.getElementById('prod-sku').value = p.sku;
      document.getElementById('prod-category').value = p.category;
      document.getElementById('prod-image').value = p.image || '';
      document.getElementById('prod-cost').value = p.cost;
      document.getElementById('prod-price').value = p.price;
      document.getElementById('prod-stock').value = p.stock;
      document.getElementById('prod-min-stock').value = p.minStock;
    } else {
      document.getElementById('product-modal-title').textContent = 'Novo Produto / Serviço';
      document.getElementById('prod-id').value = '';
      document.getElementById('prod-name').value = '';
      document.getElementById('prod-sku').value = 'SKU-' + Math.floor(100 + Math.random() * 900);
      document.getElementById('prod-image').value = '';
      document.getElementById('prod-cost').value = '';
      document.getElementById('prod-price').value = '';
      document.getElementById('prod-stock').value = 10;
      document.getElementById('prod-min-stock').value = 5;
    }
    updateMarginPreview();
    openModal('modal-product');
  }


function calculateProductMargin(cost, price) {
  cost = Number(cost) || 0;
  price = Number(price) || 0;

  if (price <= 0) return 0;

  return ((price - cost) / price) * 100;
}


  
function updateMarginPreview() {
  const cost = parseFloat(document.getElementById('prod-cost').value) || 0;
  const price = parseFloat(document.getElementById('prod-price').value) || 0;

  const margin = calculateProductMargin(cost, price);

  document.getElementById('prod-margin-preview').textContent =
    `${margin.toFixed(2)}%`;
}


  function saveProduct(e) {
    e.preventDefault();
    const data = getStoreData();
    const id = document.getElementById('prod-id').value;
    const item = {
      id: id || 'p-' + Date.now(),
      name: document.getElementById('prod-name').value.trim(),
      sku: document.getElementById('prod-sku').value.trim(),
      category: document.getElementById('prod-category').value,
      image: document.getElementById('prod-image').value.trim(),
      cost: parseFloat(document.getElementById('prod-cost').value) || 0,
      price: parseFloat(document.getElementById('prod-price').value) || 0,
      stock: parseInt(document.getElementById('prod-stock').value, 10) || 0,
      minStock: parseInt(document.getElementById('prod-min-stock').value, 10) || 0
    };

    if (id) {
      const idx = data.products.findIndex(x => x.id === id);
      if (idx !== -1) data.products[idx] = item;
    } else {
      data.products.unshift(item);
    }

    saveStoreData(data);
    closeModal('modal-product');
    renderProductsTable();
    showToast('Produto salvo com sucesso!');
  }

  function deleteProduct(id) {
    const data = getStoreData();
    data.products = data.products.filter(p => p.id !== id);
    saveStoreData(data);
    renderProductsTable();
    showToast('Item removido do catálogo.');
  }

  function renderProductsTable() {
    const data = getStoreData();
    const q = (document.getElementById('prod-search')?.value || '').toLowerCase();
    const cat = document.getElementById('prod-category-filter')?.value || 'ALL';

    const filtered = data.products.filter(p => {
      const matchQ = p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = cat === 'ALL' || p.category === cat;
      return matchQ && matchCat;
    });

    const tbody = document.getElementById('products-table-body');
    const mobileCards = document.getElementById('products-mobile-cards');

    tbody.innerHTML = filtered.map(p => {
      const margin = calculateProductMargin(p.cost, p.price).toFixed(2);
      const low = p.stock <= p.minStock;
      return `
        <tr class="hover:bg-slate-50/80 transition">
          <td class="py-3.5 px-5">
            <p class="font-bold text-slate-900">${p.name}</p>
            <span class="text-xs text-slate-400 font-mono">${p.sku}</span>
          </td>
          <td class="py-3.5 px-4"><span class="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">${p.category}</span></td>
          <td class="py-3.5 px-4 text-slate-500">${formatBRL(p.cost)}</td>
          <td class="py-3.5 px-4 font-bold text-slate-900">${formatBRL(p.price)}</td>
          <td class="py-3.5 px-4"><span class="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">${margin}%</span></td>
          <td class="py-3.5 px-4">
            <span class="px-2.5 py-1 rounded-full text-xs font-bold ${low ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
              ${p.stock} un. ${low ? '• Baixo' : ''}
            </span>
          </td>
          <td class="py-3.5 px-5 text-right space-x-2">
            <button onclick="openProductModal('${p.id}')" class="text-xs font-semibold text-brand-600 hover:underline">Editar</button>
            <button onclick="deleteProduct('${p.id}')" class="text-xs font-semibold text-rose-600 hover:underline">Excluir</button>
          </td>
        </tr>
      `;
    }).join('');

    mobileCards.innerHTML = filtered.map(p => {
      const margin = p.price > 0 ? (((p.price - p.cost) / p.price) * 100).toFixed(0) : 0;
      const low = p.stock <= p.minStock;
      return `
        <div class="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
          <div class="flex justify-between items-start gap-2">
            <div>
              <span class="text-[11px] font-mono text-slate-400">${p.sku} • ${p.category}</span>
              <h4 class="font-bold text-slate-900 text-sm">${p.name}</h4>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${low ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}">
              ${p.stock} un.
            </span>
          </div>
          <div class="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
            <span>Venda: <strong class="text-slate-900">${formatBRL(p.price)}</strong> (Margem ${margin}%)</span>
            <div class="space-x-3">
              <button onclick="openProductModal('${p.id}')" class="font-semibold text-brand-600">Editar</button>
              <button onclick="deleteProduct('${p.id}')" class="font-semibold text-rose-600">Excluir</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // =========================================================
  // FRENTE DE CAIXA (PDV)
  // =========================================================
  function populateCustomerSelect() {
    const data = getStoreData();
    const sel = document.getElementById('pdv-customer-select');
    sel.innerHTML = `<option value="">Consumidor Final (Balcão)</option>` +
      data.customers.map(c => `<option value="${c.id}">${c.name} (${c.phone})</option>`).join('');
  }

  function renderPDVCatalog() {
    const data = getStoreData();
    const q = (document.getElementById('pdv-search')?.value || '').toLowerCase();
    const cat = document.getElementById('pdv-category-filter')?.value || 'ALL';

    const filtered = data.products.filter(p => {
      const matchQ = p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
      const matchCat = cat === 'ALL' || p.category === cat;
      return matchQ && matchCat;
    });

    const grid = document.getElementById('pdv-catalog-grid');
    grid.innerHTML = filtered.map(p => `
      <div class="bg-white p-4 rounded-2xl border border-slate-200/80 hover:border-brand-500 transition flex flex-col justify-between gap-3">
        <div>
          <div class="flex items-center justify-between text-[11px] text-slate-400 mb-1">
            <span class="font-mono">${p.sku}</span>
            <span class="${p.stock <= p.minStock ? 'text-rose-600 font-bold' : ''}">Estoque: ${p.stock}</span>
          </div>
          <h4 class="font-bold text-slate-900 text-sm">${p.name}</h4>
          <p class="text-xs text-slate-500 mt-0.5">${p.category}</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-100">
          <span class="text-base font-extrabold text-brand-700">${formatBRL(p.price)}</span>
          <button onclick="addToCart('${p.id}')" ${p.stock <= 0 ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:bg-slate-200 text-white text-xs font-semibold transition">
            ${p.stock <= 0 ? 'Esgotado' : '+ Adicionar'}
          </button>
        </div>
      </div>
    `).join('');
  }

  function addToCart(productId) {
    const data = getStoreData();
    const prod = data.products.find(p => p.id === productId);
    if (!prod || prod.stock <= 0) return;

    const existing = cart.find(c => c.productId === productId);
    if (existing) {
      if (existing.qty >= prod.stock) {
        showToast('Limite de estoque disponível atingido.', 'error');
        return;
      }
      existing.qty += 1;
    } else {
      cart.push({ productId: prod.id, name: prod.name, category: prod.category, price: prod.price, cost: prod.cost, qty: 1 });
    }
    renderCart();
  }

  function updateCartQty(productId, delta) {
    const idx = cart.findIndex(c => c.productId === productId);
    if (idx === -1) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    renderCart();
  }

  function clearCart() {
    cart = [];
    document.getElementById('pdv-discount').value = 0;
    renderCart();
  }

  function renderCart() {
    const container = document.getElementById('pdv-cart-items');
    if (cart.length === 0) {
      container.innerHTML = `<p class="py-8 text-center text-xs text-slate-400">Carrinho vazio. Selecione produtos ao lado.</p>`;
    } else {
      container.innerHTML = cart.map(item => `
        <div class="py-2.5 flex items-center justify-between gap-2">
          <div class="min-w-0">
            <p class="text-xs font-bold text-slate-900 truncate">${item.name}</p>
            <p class="text-[11px] text-slate-500">${formatBRL(item.price)} un.</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="updateCartQty('${item.productId}', -1)" class="w-6 h-6 rounded-lg bg-slate-100 font-bold text-xs">-</button>
            <span class="text-xs font-bold w-4 text-center">${item.qty}</span>
            <button onclick="updateCartQty('${item.productId}', 1)" class="w-6 h-6 rounded-lg bg-slate-100 font-bold text-xs">+</button>
          </div>
        </div>
      `).join('');
    }

    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const discount = Math.min(subtotal, parseFloat(document.getElementById('pdv-discount')?.value) || 0);
    const total = Math.max(0, subtotal - discount);

    document.getElementById('pdv-subtotal').textContent = formatBRL(subtotal);
    document.getElementById('pdv-discount-display').textContent = `- ${formatBRL(discount)}`;
    document.getElementById('pdv-total').textContent = formatBRL(total);
  }

  function finalizeSale() {
    if (cart.length === 0) {
      showToast('Adicione pelo menos um item ao carrinho.', 'error');
      return;
    }

    const data = getStoreData();
    const subtotal = cart.reduce((acc, i) => acc + i.price * i.qty, 0);
    const totalCost = cart.reduce((acc, i) => acc + i.cost * i.qty, 0);
    const discount = Math.min(subtotal, parseFloat(document.getElementById('pdv-discount').value) || 0);
    const total = Math.max(0, subtotal - discount);
    const profit = total - totalCost;
    const payment = document.getElementById('pdv-payment-method').value;
    const custId = document.getElementById('pdv-customer-select').value;
    const customer = data.customers.find(c => c.id === custId);

    // Baixa no estoque
    cart.forEach(item => {
      const prod = data.products.find(p => p.id === item.productId);
      if (prod) prod.stock = Math.max(0, prod.stock - item.qty);
    });

    // Atualiza cliente
    if (customer) {
      customer.totalSpent += total;
      customer.ordersCount += 1;
    }

    // Registra Venda & Receita Financeira
    data.sales.unshift({
      id: 's-' + Date.now(),
      date: new Date().toISOString(),
      customerName: customer ? customer.name : 'Consumidor Final',
      items: [...cart],
      discount,
      total,
      profit,
      payment
    });

    data.finance.unshift({
      id: 'f-' + Date.now(),
      desc: `Venda PDV (${payment}) - ${customer ? customer.name : 'Balcão'}`,
      type: 'receivable',
      amount: total,
      due: new Date().toISOString().slice(0, 10),
      status: 'Pago'
    });

    saveStoreData(data);
    clearCart();
    renderPDVCatalog();
    showToast(`Venda de ${formatBRL(total)} concluída via ${payment}!`);
  }

  // =========================================================
  // CLIENTES
  // =========================================================
  function openCustomerModal() {
    document.getElementById('cust-name').value = '';
    document.getElementById('cust-phone').value = '';
    document.getElementById('cust-email').value = '';
    openModal('modal-customer');
  }

  function saveCustomer(e) {
    e.preventDefault();
    const data = getStoreData();
    data.customers.unshift({
      id: 'c-' + Date.now(),
      name: document.getElementById('cust-name').value.trim(),
      phone: document.getElementById('cust-phone').value.trim(),
      email: document.getElementById('cust-email').value.trim() || 'Não informado',
      totalSpent: 0,
      ordersCount: 0
    });
    saveStoreData(data);
    closeModal('modal-customer');
    renderCustomersGrid();
    showToast('Cliente cadastrado com sucesso!');
  }

  
function renderCustomersGrid() {
  const data = getStoreData();
  const grid = document.getElementById('customers-grid');

  grid.innerHTML = data.customers.map(c => {
    const cleanPhone = c.phone.replace(/\D/g, '');

    return `
      <div class="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs space-y-3">

        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-brand-100 text-brand-700 font-bold text-sm flex items-center justify-center">
            ${getInitials(c.name)}
          </div>

          <div class="min-w-0">
            <h4 class="font-bold text-slate-900 text-sm">${c.name}</h4>
            <p class="text-xs text-slate-500">${c.email}</p>
          </div>
        </div>

        <div class="flex justify-between text-xs bg-slate-50 p-3 rounded-xl">
          <div>
            <span class="text-slate-400 block">Total Comprado</span>
            <strong class="text-slate-900 text-sm">${formatBRL(c.totalSpent)}</strong>
          </div>

          <div class="text-right">
            <span class="text-slate-400 block">Pedidos</span>
            <strong class="text-slate-900 text-sm">${c.ordersCount}</strong>
          </div>
        </div>

        <a
          href="https://wa.me/55${cleanPhone}"
          target="_blank"
          rel="noopener"
          class="w-full py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition"
        >
          WhatsApp: ${c.phone}
        </a>

        <button
          onclick="deleteCustomer('${c.id}')"
          class="w-full py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-xs transition"
        >
          Excluir cliente
        </button>

      </div>
    `;
  }).join('');
}

function deleteCustomer(id) {
  const data = getStoreData();

  const customer = data.customers.find(c => c.id === id);

  if (!customer) return;

  const confirmed = confirm(
    `Deseja realmente excluir o cliente ${customer.name}?`
  );

  if (!confirmed) return;

  data.customers = data.customers.filter(c => c.id !== id);

  saveStoreData(data);

  renderCustomersGrid();
  populateCustomerSelect();

  showToast('Cliente excluído com sucesso!');
}


  // =========================================================
  // FINANCEIRO
  // =========================================================
  function openFinanceModal() {
    document.getElementById('fin-desc').value = '';
    document.getElementById('fin-amount').value = '';
    document.getElementById('fin-due').value = new Date().toISOString().slice(0, 10);
    openModal('modal-finance');
  }

  function saveFinanceEntry(e) {
    e.preventDefault();
    const data = getStoreData();
    data.finance.unshift({
      id: 'f-' + Date.now(),
      desc: document.getElementById('fin-desc').value.trim(),
      type: document.getElementById('fin-type').value,
      amount: parseFloat(document.getElementById('fin-amount').value) || 0,
      due: document.getElementById('fin-due').value,
      status: document.getElementById('fin-status').value
    });
    saveStoreData(data);
    closeModal('modal-finance');
    renderFinanceView();
    showToast('Lançamento registrado!');
  }

  function markAsPaid(id) {
    const data = getStoreData();
    const entry = data.finance.find(f => f.id === id);
    if (entry) entry.status = 'Pago';
    saveStoreData(data);
    renderFinanceView();
    showToast('Status atualizado para Pago.');
  }

  function renderFinanceView() {
    const data = getStoreData();
    const receivable = data.finance.filter(f => f.type === 'receivable' && f.status !== 'Pago').reduce((a, b) => a + b.amount, 0);
    const payable = data.finance.filter(f => f.type === 'payable' && f.status !== 'Pago').reduce((a, b) => a + b.amount, 0);
    const paidIn = data.finance.filter(f => f.type === 'receivable' && f.status === 'Pago').reduce((a, b) => a + b.amount, 0);
    const paidOut = data.finance.filter(f => f.type === 'payable' && f.status === 'Pago').reduce((a, b) => a + b.amount, 0);

    document.getElementById('fin-receivable').textContent = formatBRL(receivable);
    document.getElementById('fin-payable').textContent = formatBRL(payable);
    document.getElementById('fin-balance').textContent = formatBRL(paidIn - paidOut);

    const statusBadge = st => {
      if (st === 'Pago') return 'bg-emerald-100 text-emerald-700';
      if (st === 'Atrasado') return 'bg-rose-100 text-rose-700';
      return 'bg-amber-100 text-amber-700';
    };

    document.getElementById('finance-table-body').innerHTML = data.finance.map(f => `
      <tr class="hover:bg-slate-50">
        <td class="py-3.5 px-5 font-semibold text-slate-900">${f.desc}</td>
        <td class="py-3.5 px-4 text-xs font-bold ${f.type === 'receivable' ? 'text-emerald-600' : 'text-rose-600'}">
          ${f.type === 'receivable' ? 'Receita (+)' : 'Despesa (-)'}
        </td>
        <td class="py-3.5 px-4 text-slate-500 text-xs">${f.due}</td>
        <td class="py-3.5 px-4 font-bold text-slate-900">${formatBRL(f.amount)}</td>
        <td class="py-3.5 px-4"><span class="px-2.5 py-1 rounded-full text-xs font-bold ${statusBadge(f.status)}">${f.status}</span></td>
        <td class="py-3.5 px-5 text-right">
          ${f.status !== 'Pago' ? `<button onclick="markAsPaid('${f.id}')" class="text-xs font-semibold text-brand-600 hover:underline">Dar Baixa</button>` : '<span class="text-xs text-slate-400">Conciliado</span>'}
        </td>
      </tr>
    `).join('');

    document.getElementById('finance-mobile-cards').innerHTML = data.finance.map(f => `
      <div class="bg-white p-4 rounded-2xl border border-slate-200/80 space-y-2">
        <div class="flex justify-between items-start">
          <h4 class="font-bold text-slate-900 text-sm">${f.desc}</h4>
          <span class="px-2 py-0.5 rounded-full text-[11px] font-bold ${statusBadge(f.status)}">${f.status}</span>
        </div>
        <div class="flex justify-between items-center text-xs pt-2 border-t border-slate-100">
          <span class="font-bold ${f.type === 'receivable' ? 'text-emerald-600' : 'text-rose-600'}">${formatBRL(f.amount)} • Venc: ${f.due}</span>
          ${f.status !== 'Pago' ? `<button onclick="markAsPaid('${f.id}')" class="font-semibold text-brand-600">Dar Baixa</button>` : ''}
        </div>
      </div>
    `).join('');
  }

  // Boot
  initSeedData();
  checkAuthRoute();
