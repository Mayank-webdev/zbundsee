const STORAGE_KEYS = {
      products: 'novashop_products_v1',
      categories: 'novashop_categories_v1',
      cart: 'novashop_cart_v1',
      ai: 'novashop_ai_settings_v1',
      orders: 'novashop_orders_v1'
    };

    const DEFAULT_CATEGORIES = [
      { id: 'cat-1', name: 'Electronics', description: 'Audio, wearables, and smart gadgets.' },
      { id: 'cat-2', name: 'Apparel', description: 'Minimalist everyday clothing & outerwear.' },
      { id: 'cat-3', name: 'Home & Living', description: 'Modern workspace and home essentials.' },
      { id: 'cat-4', name: 'Accessories', description: 'Travel bags, wallets, and daily carry.' }
    ];

    const DEFAULT_PRODUCTS = [
      {
        id: 'prod-1',
        name: 'BundesSound Wireless Headphones',
        category: 'Electronics',
        price: 179.99,
        stock: 18,
        model3d: 'headphones',
        color3d: '#6366f1',
        image: 'https://placehold.co/600x400/4f46e5/ffffff?text=Headphones',
        description: 'Active noise-canceling over-ear headphones with 40-hour battery life and studio-grade spatial audio.'
      },
      {
        id: 'prod-2',
        name: 'ChronoFit Smart Watch Pro',
        category: 'Electronics',
        price: 229.00,
        stock: 12,
        model3d: 'smartwatch',
        color3d: '#38bdf8',
        image: 'https://placehold.co/600x400/0f172a/ffffff?text=Smart+Watch',
        description: 'Ultra-bright AMOLED display, continuous heart-rate tracking, GPS, and 7-day battery endurance.'
      },
      {
        id: 'prod-3',
        name: 'Essential Merino Hoodie',
        category: 'Apparel',
        price: 89.50,
        stock: 30,
        model3d: 'hoodie',
        color3d: '#64748b',
        image: 'https://placehold.co/600x400/334155/ffffff?text=Merino+Hoodie',
        description: 'Breathable, temperature-regulating merino wool blend designed for effortless layering all season.'
      },
      {
        id: 'prod-4',
        name: 'Minimalist Ceramic Desk Lamp',
        category: 'Home & Living',
        price: 64.00,
        stock: 9,
        model3d: 'lamp',
        color3d: '#10b981',
        image: 'https://placehold.co/600x400/059669/ffffff?text=Desk+Lamp',
        description: 'Warm dimmable LED illumination housed in a matte ceramic base to elevate your workspace ambiance.'
      },
      {
        id: 'prod-5',
        name: 'Aero Ceramic Travel Mug',
        category: 'Home & Living',
        price: 32.00,
        stock: 42,
        model3d: 'mug',
        color3d: '#8b5cf6',
        image: 'https://placehold.co/600x400/7c3aed/ffffff?text=Travel+Mug',
        description: 'Double-wall insulated tumbler with a smooth ceramic interior coating that keeps coffee pure and hot.'
      },
      {
        id: 'prod-6',
        name: 'Urban Tech Sling Bag',
        category: 'Accessories',
        price: 54.99,
        stock: 15,
        model3d: 'bag',
        color3d: '#3b82f6',
        image: 'https://placehold.co/600x400/2563eb/ffffff?text=Sling+Bag',
        description: 'Water-resistant everyday carry sling featuring magnetic buckles and padded compartments for gadgets.'
      }
    ];

    const DEFAULT_AI_SETTINGS = {
      provider: 'gemini',
      apiKey: 'AQ.Ab8RN6J3L2O6oRnuzm_IzXP57monHZ2yKRyZ7YObq_AXVu3cdw',
      model: 'gemini-2.5-flash',
      endpoint: 'https://generativelanguage.googleapis.com/v1beta',
      features: { desc: true, chat: false, seo: false }
    };

    const PROVIDER_DEFAULTS = {
      gemini: { model: 'gemini-2.5-flash', endpoint: 'https://generativelanguage.googleapis.com/v1beta' },
      openai: { model: 'gpt-4o-mini', endpoint: 'https://api.openai.com/v1' },
      anthropic: { model: 'claude-3-5-haiku-latest', endpoint: 'https://api.anthropic.com/v1' },
      custom: { model: '', endpoint: '' }
    };


    // ==================== DISPLAY CURRENCY ====================
    // Product prices remain stored in USD. This layer only converts displayed values.
    const CURRENCY_STORAGE_KEY = 'bundesshop_display_currency_v1';
    const CURRENCY_META = {
      USD: { locale: 'en-US', name: 'US Dollar' },
      INR: { locale: 'en-IN', name: 'Indian Rupee' },
      EUR: { locale: 'de-DE', name: 'Euro' },
      GBP: { locale: 'en-GB', name: 'British Pound' },
      AED: { locale: 'en-AE', name: 'UAE Dirham' },
      JPY: { locale: 'ja-JP', name: 'Japanese Yen' },
      CAD: { locale: 'en-CA', name: 'Canadian Dollar' },
      AUD: { locale: 'en-AU', name: 'Australian Dollar' }
    };
    let displayCurrency = localStorage.getItem(CURRENCY_STORAGE_KEY) || 'USD';
    if (!CURRENCY_META[displayCurrency]) displayCurrency = 'USD';
    let usdRates = { USD: 1, INR: 92.3659 };
    let ratesUpdatedAt = null;

    function formatMoney(usdAmount) {
      const converted = Number(usdAmount || 0) * (usdRates[displayCurrency] || 1);
      const meta = CURRENCY_META[displayCurrency] || CURRENCY_META.USD;
      try {
        return new Intl.NumberFormat(meta.locale, {
          style: 'currency',
          currency: displayCurrency,
          minimumFractionDigits: displayCurrency === 'JPY' ? 0 : 2,
          maximumFractionDigits: displayCurrency === 'JPY' ? 0 : 2
        }).format(converted);
      } catch {
        return `${displayCurrency} ${converted.toFixed(2)}`;
      }
    }

    function updateCurrencyStatus(isLive) {
      const el = document.getElementById('currency-rate-status');
      if (!el) return;
      const rate = usdRates[displayCurrency] || 1;
      const dot = isLive ? 'bg-emerald-400' : 'bg-amber-400';
      const dateText = ratesUpdatedAt ? ` · Updated ${new Date(ratesUpdatedAt).toLocaleDateString()}` : '';
      el.innerHTML = `<span class="inline-block w-1.5 h-1.5 rounded-full ${dot}"></span>
        1 USD = ${new Intl.NumberFormat('en-US',{maximumFractionDigits:4}).format(rate)} ${displayCurrency}${dateText}
        <span class="text-slate-600">· Reference rate, not a payment quote</span>`;
    }

    async function loadCurrencyRates() {
      let live = false;
      try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD', { cache: 'no-store' });
        if (!response.ok) throw new Error('Rate service unavailable');
        const data = await response.json();
        if (data.result !== 'success' || !data.rates) throw new Error('Invalid rate response');
        Object.keys(CURRENCY_META).forEach(code => {
          if (Number.isFinite(data.rates[code]) && data.rates[code] > 0) usdRates[code] = data.rates[code];
        });
        ratesUpdatedAt = data.time_last_update_utc || new Date().toISOString();
        live = true;
      } catch (error) {
        console.warn('Could not refresh currency rates; using fallback reference rates.', error);
      }
      const picker = document.getElementById('currency-select');
      if (picker) picker.value = displayCurrency;
      updateCurrencyStatus(live);
      renderStorefront();
      renderCart();
      if (state.view === 'admin') renderAdmin();
    }

    function changeDisplayCurrency(code) {
      if (!CURRENCY_META[code]) return;
      displayCurrency = code;
      localStorage.setItem(CURRENCY_STORAGE_KEY, code);
      updateCurrencyStatus(Boolean(ratesUpdatedAt));
      renderStorefront();
      renderCart();
      if (state.view === 'admin') renderAdmin();
      if (!document.getElementById('viewer3d-modal').classList.contains('hidden')) {
        const productId = document.getElementById('v3d-title').dataset.productId;
        const product = state.products.find(p => p.id === productId);
        if (product) document.getElementById('v3d-price').textContent = formatMoney(product.price);
      }
    }

    // App State
    let state = {
      view: 'store', // 'store' | 'admin'
      adminTab: 'products', // 'products' | 'categories' | 'ai'
      selectedCategory: 'All',
      searchQuery: '',
      categories: [],
      products: [],
      cart: [],
      orders: [],
      aiSettings: { ...DEFAULT_AI_SETTINGS }
    };

    // ==================== STORAGE HELPERS ====================
    function loadState() {
      try {
        state.categories = JSON.parse(localStorage.getItem(STORAGE_KEYS.categories)) || [...DEFAULT_CATEGORIES];
        state.products = JSON.parse(localStorage.getItem(STORAGE_KEYS.products)) || [...DEFAULT_PRODUCTS];
        state.cart = JSON.parse(localStorage.getItem(STORAGE_KEYS.cart)) || [];
        state.orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.orders)) || [];
        state.aiSettings = { ...DEFAULT_AI_SETTINGS, ...(JSON.parse(localStorage.getItem(STORAGE_KEYS.ai)) || {}) };
      } catch (e) {
        console.error('Error loading localStorage:', e);
        state.categories = [...DEFAULT_CATEGORIES];
        state.products = [...DEFAULT_PRODUCTS];
        state.cart = [];
        state.orders = [];
        state.aiSettings = { ...DEFAULT_AI_SETTINGS };
      }
    }

    function saveState() {
      localStorage.setItem(STORAGE_KEYS.categories, JSON.stringify(state.categories));
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(state.products));
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(state.cart));
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(state.orders));
      localStorage.setItem(STORAGE_KEYS.ai, JSON.stringify(state.aiSettings));
    }

    // ==================== TOAST NOTIFICATIONS ====================
    function showToast(message, type = 'success') {
      const container = document.getElementById('toast-container');
      const colors = {
        success: 'bg-[#131a26] text-emerald-300 border border-emerald-500/40 shadow-lg',
        error: 'bg-rose-950/95 text-rose-300 border border-rose-500/50',
        info: 'bg-[#131a26] text-[#f8fafc] border border-slate-700'
      };
      const icons = {
        success: 'fa-circle-check',
        error: 'fa-circle-exclamation',
        info: 'fa-circle-info'
      };

      const toast = document.createElement('div');
      toast.className = `pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-xl shadow-lg text-sm font-medium transition-all duration-300 ${colors[type] || colors.info}`;
      toast.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><span>${escapeHtml(message)}</span>`;
      container.appendChild(toast);

      setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-2');
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
    }

    function placeholderImg(text) {
      return `https://placehold.co/600x400/6366f1/ffffff?text=${encodeURIComponent(text || 'Product')}`;
    }

    // ==================== VIEW & TAB SWITCHING ====================
    function switchView(view) {
      state.view = view;
      const storeEl = document.getElementById('storefront-view');
      const adminEl = document.getElementById('admin-view');
      const label = document.getElementById('toggle-view-label');
      const searchWrap = document.getElementById('header-search-wrap');
      const mobileSearchWrap = document.getElementById('mobile-search-wrap');

      if (view === 'admin') {
        storeEl.classList.add('hidden');
        adminEl.classList.remove('hidden');
        searchWrap.classList.add('sm:hidden');
        mobileSearchWrap.classList.add('hidden');
        label.textContent = 'Storefront';
        renderAdmin();
      } else {
        adminEl.classList.add('hidden');
        storeEl.classList.remove('hidden');
        searchWrap.classList.remove('sm:hidden');
        mobileSearchWrap.classList.remove('hidden');
        label.textContent = 'Admin Panel';
        renderStorefront();
      }
    }

    function toggleView() {
      switchView(state.view === 'store' ? 'admin' : 'store');
    }

    function switchAdminTab(tab) {
      state.adminTab = tab;
      ['products', 'categories', 'orders', 'ai'].forEach(t => {
        const panel = document.getElementById(`admin-tab-${t}`);
        const btn = document.getElementById(`tab-btn-${t}`);
        if (!panel || !btn) return;
        if (t === tab) {
          panel.classList.remove('hidden');
          btn.className = 'admin-tab-btn flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition whitespace-nowrap w-full text-left surface-btn';
        } else {
          panel.classList.add('hidden');
          btn.className = 'admin-tab-btn flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition whitespace-nowrap w-full text-left bg-[#131a26] text-[#94a3b8] hover:bg-slate-800 hover:text-[#f8fafc] border border-slate-800';
        }
      });
    }

    function syncSearch(val) {
      state.searchQuery = val;
      document.getElementById('search-input').value = val;
      document.getElementById('mobile-search-input').value = val;
      renderStorefront();
    }

    // ==================== STOREFRONT RENDER ====================
    function renderStorefront() {
      const searchVal = (document.getElementById('search-input')?.value || state.searchQuery || '').toLowerCase().trim();
      state.searchQuery = searchVal;

      // Render category filter pills
      const filtersEl = document.getElementById('category-filters');
      const cats = ['All', ...state.categories.map(c => c.name)];
      filtersEl.innerHTML = cats.map(cat => {
        const active = state.selectedCategory === cat;
        return `
          <button
            onclick="selectCategory('${escapeHtml(cat)}')"
            class="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
              active
                ? 'surface-btn font-bold'
                : 'bg-[#131a26] text-[#94a3b8] border border-slate-800 hover:border-slate-600 hover:text-[#f8fafc]'
            }"
          >${escapeHtml(cat)}</button>
        `;
      }).join('');

      // Filter products
      const filtered = state.products.filter(p => {
        const matchesCat = state.selectedCategory === 'All' || p.category === state.selectedCategory;
        const matchesSearch = !searchVal ||
          p.name.toLowerCase().includes(searchVal) ||
          p.category.toLowerCase().includes(searchVal) ||
          (p.description || '').toLowerCase().includes(searchVal);
        return matchesCat && matchesSearch;
      });

      document.getElementById('product-count-label').textContent = `Showing ${filtered.length} product${filtered.length === 1 ? '' : 's'}`;

      const grid = document.getElementById('product-grid');
      const empty = document.getElementById('store-empty-state');

      if (filtered.length === 0) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        return;
      }

      empty.classList.add('hidden');
      grid.innerHTML = filtered.map(p => {
        const inStock = Number(p.stock) > 0;
        const imgUrl = p.image || placeholderImg(p.name);
        return `
          <article class="surface-card rounded-2xl overflow-hidden flex flex-col">
            <div class="relative aspect-[3/2] bg-[#0b0f17] overflow-hidden border-b border-slate-800">
              <img
                src="${escapeHtml(imgUrl)}"
                alt="${escapeHtml(p.name)}"
                onerror="this.src='${placeholderImg(p.name)}'"
                class="w-full h-full object-cover"
              />
              <span class="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0b0f17]/85 text-[#f8fafc] border border-slate-700 backdrop-blur-sm">
                ${escapeHtml(p.category)}
              </span>
              <button
                onclick="open3DViewer('${escapeHtml(p.id)}')"
                class="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-semibold bg-[#0b0f17]/85 hover:bg-slate-800 text-[#f8fafc] border border-slate-700 backdrop-blur-md transition"
              >
                <i class="fa-solid fa-cube text-emerald-400"></i> View in 3D
              </button>
            </div>
            <div class="p-5 flex-1 flex flex-col">
              <div class="flex items-start justify-between gap-2">
                <h3 class="font-bold text-[#f8fafc] text-base leading-snug">${escapeHtml(p.name)}</h3>
                <span class="font-extrabold text-emerald-400 text-base shrink-0">${formatMoney(p.price)}</span>
              </div>
              <p class="mt-2 text-sm text-[#94a3b8] line-clamp-2 flex-1">${escapeHtml(p.description)}</p>
              <div class="mt-4 pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
                <span class="inline-flex items-center gap-1.5 text-xs font-semibold ${inStock ? 'text-emerald-400' : 'text-rose-400'}">
                  <span class="w-2 h-2 rounded-full ${inStock ? 'bg-emerald-400' : 'bg-rose-500'}"></span>
                  ${inStock ? `${p.stock} in stock` : 'Out of stock'}
                </span>
                <button
                  onclick="addToCart('${escapeHtml(p.id)}')"
                  ${!inStock ? 'disabled' : ''}
                  class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    inStock
                      ? 'surface-btn'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }"
                >
                  <i class="fa-solid fa-cart-plus"></i> Add to Cart
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function selectCategory(cat) {
      state.selectedCategory = cat;
      renderStorefront();
    }

    // ==================== CART LOGIC ====================
    function openCart() {
      document.getElementById('cart-overlay').classList.remove('hidden');
      renderCart();
    }

    function closeCart() {
      document.getElementById('cart-overlay').classList.add('hidden');
    }

    function updateCartBadge() {
      const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
      document.getElementById('cart-badge').textContent = totalItems;
    }

    function addToCart(productId) {
      const product = state.products.find(p => p.id === productId);
      if (!product) return;

      const existing = state.cart.find(item => item.productId === productId);
      if (existing) {
        if (existing.qty >= product.stock) {
          showToast('Maximum available stock reached.', 'info');
          return;
        }
        existing.qty += 1;
      } else {
        if (Number(product.stock) < 1) {
          showToast('This item is currently out of stock.', 'info');
          return;
        }
        state.cart.push({ productId, qty: 1 });
      }
      saveState();
      updateCartBadge();
      showToast(`${product.name} added to cart!`);
    }

    function updateCartQty(productId, delta) {
      const item = state.cart.find(i => i.productId === productId);
      const product = state.products.find(p => p.id === productId);
      if (!item || !product) return;

      const nextQty = item.qty + delta;
      if (nextQty <= 0) {
        state.cart = state.cart.filter(i => i.productId !== productId);
      } else if (nextQty > product.stock) {
        showToast('Not enough stock available.', 'info');
        return;
      } else {
        item.qty = nextQty;
      }
      saveState();
      updateCartBadge();
      renderCart();
    }

    function removeFromCart(productId) {
      state.cart = state.cart.filter(i => i.productId !== productId);
      saveState();
      updateCartBadge();
      renderCart();
      showToast('Item removed from cart.', 'info');
    }

    function renderCart() {
      const container = document.getElementById('cart-items');
      let subtotal = 0;

      if (state.cart.length === 0) {
        container.innerHTML = `
          <div class="text-center py-12 text-[#94a3b8]">
            <i class="fa-solid fa-bag-shopping text-4xl mb-3 text-slate-600"></i>
            <p class="text-sm font-medium text-[#f8fafc]">Your cart is empty</p>
            <p class="text-xs mt-1">Browse products and add items to get started.</p>
          </div>
        `;
        document.getElementById('cart-subtotal').textContent = formatMoney(0);
        return;
      }

      container.innerHTML = state.cart.map(item => {
        const product = state.products.find(p => p.id === item.productId);
        if (!product) return '';
        subtotal += Number(product.price) * item.qty;
        const imgUrl = product.image || placeholderImg(product.name);
        return `
          <div class="flex gap-3 p-3 rounded-xl bg-slate-900/70 border border-slate-800">
            <img src="${escapeHtml(imgUrl)}" onerror="this.src='${placeholderImg(product.name)}'" class="w-16 h-16 rounded-lg object-cover bg-[#0b0f17] shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between gap-2">
                <h4 class="text-sm font-semibold text-[#f8fafc] truncate">${escapeHtml(product.name)}</h4>
                <button onclick="removeFromCart('${escapeHtml(product.id)}')" class="text-slate-500 hover:text-rose-400 text-xs">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
              <p class="text-xs text-[#94a3b8] mt-0.5">${formatMoney(product.price)} each</p>
              <div class="mt-2 flex items-center justify-between">
                <div class="inline-flex items-center gap-2 bg-[#0b0f17] border border-slate-700 rounded-lg px-2 py-0.5">
                  <button onclick="updateCartQty('${escapeHtml(product.id)}', -1)" class="text-slate-300 hover:text-white text-xs px-1">-</button>
                  <span class="text-xs font-bold w-4 text-center text-[#f8fafc]">${item.qty}</span>
                  <button onclick="updateCartQty('${escapeHtml(product.id)}', 1)" class="text-slate-300 hover:text-white text-xs px-1">+</button>
                </div>
                <span class="text-sm font-bold text-[#f8fafc]">${formatMoney(Number(product.price) * item.qty)}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      document.getElementById('cart-subtotal').textContent = formatMoney(subtotal);
    }

    function checkoutCart() {
      if (state.cart.length === 0) {
        showToast('Add items to your cart before checking out.', 'info');
        return;
      }
      renderCheckoutModal();
    }

    function renderCheckoutModal() {
      const totalUsd = state.cart.reduce((sum, item) => {
        const product = state.products.find(p => p.id === item.productId);
        return sum + (product ? Number(product.price) * item.qty : 0);
      }, 0);
      const totalInr = (totalUsd * (usdRates.INR || 1)).toFixed(2);
      let modal = document.getElementById('checkout-modal');
      if (!modal) {
        modal = document.createElement('div');
        modal.id = 'checkout-modal';
        modal.className = 'fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm';
        document.body.appendChild(modal);
      }
      modal.innerHTML = `<section role="dialog" aria-modal="true" aria-labelledby="checkout-title" class="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-3xl border border-slate-700 bg-[#0b0f17] p-6 text-[#f8fafc] shadow-2xl">
        <div class="flex items-start justify-between gap-4"><div><h2 id="checkout-title" class="text-xl font-extrabold">Checkout</h2><p class="mt-1 text-sm text-slate-400">Delivery details and UPI payment</p></div><button type="button" onclick="closeCheckout()" aria-label="Close checkout" class="rounded-lg p-2 text-slate-400 hover:bg-slate-800">✕</button></div>
        <div class="my-5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4"><div class="flex justify-between text-sm"><span class="text-slate-300">Amount due</span><strong class="text-lg text-emerald-300">₹${totalInr} INR</strong></div><p class="mt-1 text-xs text-slate-400">Converted from ${escapeHtml(formatMoney(totalUsd))} at the displayed reference rate.</p></div>
        <form id="checkout-form" class="space-y-3">
          <label class="block text-sm font-semibold">Full name<input name="name" required autocomplete="name" maxlength="100" class="mt-1 w-full rounded-xl border border-slate-700 bg-[#131a26] px-3 py-2.5" /></label>
          <label class="block text-sm font-semibold">Email<input name="email" required type="email" autocomplete="email" maxlength="160" class="mt-1 w-full rounded-xl border border-slate-700 bg-[#131a26] px-3 py-2.5" /></label>
          <label class="block text-sm font-semibold">Phone<input name="phone" required type="tel" autocomplete="tel" maxlength="20" class="mt-1 w-full rounded-xl border border-slate-700 bg-[#131a26] px-3 py-2.5" /></label>
          <label class="block text-sm font-semibold">Delivery address<textarea name="address" required autocomplete="street-address" maxlength="400" rows="3" class="mt-1 w-full rounded-xl border border-slate-700 bg-[#131a26] px-3 py-2.5"></textarea></label>
          <div class="rounded-xl border border-slate-700 bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-300"><b class="text-white">Pay by Google Pay / UPI</b><br/>Payee: 8512031889@fam<br/>Your UPI app will open with the amount and order reference filled in. Check the payee and amount before authorizing. Your order remains pending until the seller verifies payment.</div>
          <button class="w-full rounded-xl bg-emerald-500 px-4 py-3 font-bold text-slate-950 hover:bg-emerald-400" type="submit">Save order &amp; open UPI app</button>
          <p class="text-center text-[11px] text-slate-500">Checkout records are stored only in this browser. This demo has no secure server or automatic payment verification.</p>
        </form></section>`;
      modal.classList.remove('hidden');
      document.getElementById('checkout-form').addEventListener('submit', submitCheckoutOrder);
    }

    function closeCheckout() {
      document.getElementById('checkout-modal')?.classList.add('hidden');
    }

    function submitCheckoutOrder(event) {
      event.preventDefault();
      const form = event.currentTarget;
      if (!form.reportValidity()) return;
      const values = new FormData(form);
      const items = state.cart.map(item => {
        const product = state.products.find(p => p.id === item.productId);
        return product ? { productId: product.id, name: product.name, unitPrice: Number(product.price), quantity: item.qty } : null;
      }).filter(Boolean);
      if (!items.length) { showToast('Your cart no longer contains available products.', 'error'); return; }
      const usd = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
      const amountInr = Number((usd * (usdRates.INR || 1)).toFixed(2));
      const id = `BS-${Date.now().toString(36).toUpperCase()}`;
      const order = { id, createdAt: new Date().toISOString(), customer: { name: String(values.get('name')).trim(), email: String(values.get('email')).trim(), phone: String(values.get('phone')).trim(), address: String(values.get('address')).trim() }, items, totalUsd: usd, amountInr, paymentMethod: 'UPI', paymentStatus: 'Pending verification', status: 'Awaiting payment' };
      state.orders.unshift(order);
      state.cart = [];
      saveState();
      updateCartBadge();
      renderCart();
      closeCheckout();
      closeCart();
      const note = `BundesShop ${id}`;
      const upiUrl = `upi://pay?pa=8512031889@fam&pn=BundesShop%20AI&am=${amountInr.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
      window.location.href = upiUrl;
      showToast(`Order ${id} saved as pending. Verify payment before fulfillment.`, 'info');
    }

    // ==================== ADMIN RENDER ====================
    function renderAdmin() {
      // Stats
      document.getElementById('stat-products').textContent = state.products.length;
      document.getElementById('stat-categories').textContent = state.categories.length;
      const ordersList = document.getElementById('admin-orders-list');
      if (ordersList) ordersList.innerHTML = state.orders.length ? state.orders.map(order => `<article class="rounded-xl border border-slate-700 bg-slate-900/70 p-4"><div class="flex flex-wrap items-start justify-between gap-3"><div><b class="text-white">${escapeHtml(order.id)}</b><div class="mt-1 text-xs text-slate-400">${escapeHtml(order.customer?.name || '')} · ${escapeHtml(order.customer?.email || '')} · ${escapeHtml(order.customer?.phone || '')}</div></div><span class="rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-xs text-amber-300">${escapeHtml(order.paymentStatus)}</span></div><p class="mt-2 text-sm text-slate-300">${order.items.map(i => `${escapeHtml(i.name)} × ${i.quantity}`).join(', ')}</p><p class="mt-2 text-sm font-bold text-emerald-300">₹${Number(order.amountInr).toFixed(2)} INR</p><p class="mt-1 text-xs text-slate-400">${escapeHtml(order.customer?.address || '')}</p><p class="mt-2 text-[11px] text-slate-500">${new Date(order.createdAt).toLocaleString()}</p></article>`).join('') : '<p class="rounded-xl border border-slate-700 p-5 text-sm text-slate-400">No orders have been placed in this browser yet.</p>';

      const hasKey = Boolean(state.aiSettings.apiKey && state.aiSettings.apiKey.trim());
      const aiBadge = document.getElementById('stat-ai-badge');
      const aiPill = document.getElementById('ai-status-pill');
      if (hasKey) {
        aiBadge.textContent = 'AI Key: Configured';
        aiBadge.className = 'px-3 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
        aiPill.textContent = 'Configured';
        aiPill.className = 'self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30';
      } else {
        aiBadge.textContent = 'AI Key: Not Set';
        aiBadge.className = 'px-3 py-2 rounded-xl bg-slate-900 text-[#94a3b8] border border-slate-700';
        aiPill.textContent = 'Not Configured';
        aiPill.className = 'self-start sm:self-auto px-3 py-1 rounded-full text-xs font-semibold bg-slate-900 text-[#94a3b8] border border-slate-700';
      }

      // Populate Category Dropdown in Product Form
      const catSelect = document.getElementById('prod-category');
      const prevCat = catSelect.value;
      catSelect.innerHTML = state.categories.map(c =>
        `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`
      ).join('');
      if (prevCat && state.categories.some(c => c.name === prevCat)) {
        catSelect.value = prevCat;
      }

      // Products Table
      const tbody = document.getElementById('admin-products-tbody');
      if (state.products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="px-5 py-8 text-center text-slate-400">No products yet. Add your first product above!</td></tr>`;
      } else {
        tbody.innerHTML = state.products.map(p => {
          const imgUrl = p.image || placeholderImg(p.name);
          return `
            <tr class="hover:bg-slate-900/50 transition">
              <td class="px-5 py-3">
                <img src="${escapeHtml(imgUrl)}" onerror="this.src='${placeholderImg(p.name)}'" class="w-12 h-9 rounded-lg object-cover border border-slate-700" />
              </td>
              <td class="px-5 py-3 font-semibold text-[#f8fafc]">${escapeHtml(p.name)}</td>
              <td class="px-5 py-3">
                <span class="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-[#94a3b8] border border-slate-700">${escapeHtml(p.category)}</span>
              </td>
              <td class="px-5 py-3 font-semibold text-emerald-400">${formatMoney(p.price)}</td>
              <td class="px-5 py-3">
                <span class="font-semibold ${Number(p.stock) > 0 ? 'text-emerald-400' : 'text-rose-400'}">${p.stock}</span>
              </td>
              <td class="px-5 py-3 text-right space-x-1 whitespace-nowrap">
                <button onclick="open3DViewer('${escapeHtml(p.id)}')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[#f8fafc] border border-slate-700 text-xs font-semibold transition" title="Preview in 3D">
                  <i class="fa-solid fa-cube text-emerald-400"></i> 3D
                </button>
                <button onclick="editProduct('${escapeHtml(p.id)}')" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition">
                  <i class="fa-solid fa-pen"></i> Edit
                </button>
                <button onclick="deleteProduct('${escapeHtml(p.id)}')" class="px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/70 text-rose-300 border border-rose-500/40 text-xs font-semibold transition">
                  <i class="fa-solid fa-trash"></i> Delete
                </button>
              </td>
            </tr>
          `;
        }).join('');
      }

      // Categories List
      const catList = document.getElementById('admin-categories-list');
      catList.innerHTML = state.categories.map(c => {
        const count = state.products.filter(p => p.category === c.name).length;
        return `
          <div class="p-4 rounded-xl border border-slate-800 bg-slate-900/70 flex items-start justify-between gap-3">
            <div>
              <h4 class="font-bold text-[#f8fafc] text-sm">${escapeHtml(c.name)}</h4>
              <p class="text-xs text-[#94a3b8] mt-0.5">${escapeHtml(c.description || 'No description provided.')}</p>
              <span class="inline-block mt-2 px-2 py-0.5 rounded-md bg-[#0b0f17] border border-slate-800 text-[11px] font-semibold text-emerald-400">
                ${count} product${count === 1 ? '' : 's'}
              </span>
            </div>
            <button onclick="deleteCategory('${escapeHtml(c.id)}')" class="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-950/50 transition" title="Delete Category">
              <i class="fa-solid fa-trash text-xs"></i>
            </button>
          </div>
        `;
      }).join('');

      // Populate AI Settings Form
      document.getElementById('ai-provider').value = state.aiSettings.provider || 'gemini';
      document.getElementById('ai-model').value = state.aiSettings.model || '';
      document.getElementById('ai-key').value = state.aiSettings.apiKey || '';
      document.getElementById('ai-endpoint').value = state.aiSettings.endpoint || '';
      document.getElementById('ai-feat-desc').checked = Boolean(state.aiSettings.features?.desc);
      document.getElementById('ai-feat-chat').checked = Boolean(state.aiSettings.features?.chat);
      document.getElementById('ai-feat-seo').checked = Boolean(state.aiSettings.features?.seo);

      switchAdminTab(state.adminTab);
    }

    // ==================== PRODUCTS CRUD ====================
    function handleProductSubmit(e) {
      e.preventDefault();
      const id = document.getElementById('prod-id').value;
      const name = document.getElementById('prod-name').value.trim();
      const category = document.getElementById('prod-category').value;
      const price = parseFloat(document.getElementById('prod-price').value) || 0;
      const stock = parseInt(document.getElementById('prod-stock').value, 10) || 0;
      const image = document.getElementById('prod-image').value.trim() || placeholderImg(name);
      const model3d = document.getElementById('prod-model3d').value || 'cube';
      const color3d = document.getElementById('prod-color3d').value || '#6366f1';
      const description = document.getElementById('prod-desc').value.trim();

      if (id) {
        const idx = state.products.findIndex(p => p.id === id);
        if (idx !== -1) {
          state.products[idx] = { id, name, category, price, stock, image, model3d, color3d, description };
          showToast('Product updated!');
        }
      } else {
        state.products.unshift({
          id: 'prod-' + Date.now(),
          name, category, price, stock, image, model3d, color3d, description
        });
        showToast('New product added!');
      }

      saveState();
      resetProductForm();
      renderAdmin();
    }

    function editProduct(id) {
      const p = state.products.find(x => x.id === id);
      if (!p) return;
      document.getElementById('prod-id').value = p.id;
      document.getElementById('prod-name').value = p.name;
      document.getElementById('prod-category').value = p.category;
      document.getElementById('prod-price').value = p.price;
      document.getElementById('prod-stock').value = p.stock;
      document.getElementById('prod-image').value = p.image;
      document.getElementById('prod-model3d').value = p.model3d || 'cube';
      document.getElementById('prod-color3d').value = p.color3d || '#6366f1';
      document.getElementById('prod-desc').value = p.description;
      document.getElementById('product-form-title').textContent = 'Edit Product';
      document.getElementById('product-submit-btn').innerHTML = '<i class="fa-solid fa-check"></i> Update Product';
      document.getElementById('cancel-edit-btn').classList.remove('hidden');
      document.getElementById('product-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function resetProductForm() {
      document.getElementById('product-form').reset();
      document.getElementById('prod-id').value = '';
      document.getElementById('product-form-title').textContent = 'Add New Product';
      document.getElementById('product-submit-btn').innerHTML = '<i class="fa-solid fa-plus"></i> Save Product';
      document.getElementById('cancel-edit-btn').classList.add('hidden');
    }

    function deleteProduct(id) {
      state.products = state.products.filter(p => p.id !== id);
      state.cart = state.cart.filter(i => i.productId !== id);
      saveState();
      updateCartBadge();
      renderAdmin();
      showToast('Product deleted.', 'info');
    }

    // ==================== CATEGORIES CRUD ====================
    function handleCategorySubmit(e) {
      e.preventDefault();
      const name = document.getElementById('cat-name').value.trim();
      const description = document.getElementById('cat-desc').value.trim();
      if (!name) return;

      if (state.categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
        showToast('Category already exists.', 'error');
        return;
      }

      state.categories.push({ id: 'cat-' + Date.now(), name, description });
      saveState();
      document.getElementById('category-form').reset();
      renderAdmin();
      showToast(`Category "${name}" created!`);
    }

    function deleteCategory(id) {
      const cat = state.categories.find(c => c.id === id);
      if (!cat) return;
      state.categories = state.categories.filter(c => c.id !== id);
      if (state.selectedCategory === cat.name) state.selectedCategory = 'All';
      saveState();
      renderAdmin();
      showToast(`Category "${cat.name}" removed.`, 'info');
    }

    // ==================== AI API SETTINGS & AUTO-FILL ====================
    function applyProviderDefaults() {
      const provider = document.getElementById('ai-provider').value;
      const defaults = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.custom;
      document.getElementById('ai-model').value = defaults.model;
      document.getElementById('ai-endpoint').value = defaults.endpoint;
    }

    function toggleKeyVisibility() {
      const input = document.getElementById('ai-key');
      const eye = document.getElementById('ai-key-eye');
      if (input.type === 'password') {
        input.type = 'text';
        eye.className = 'fa-solid fa-eye-slash';
      } else {
        input.type = 'password';
        eye.className = 'fa-solid fa-eye';
      }
    }

    function saveAISettings(e) {
      e.preventDefault();
      state.aiSettings = {
        provider: document.getElementById('ai-provider').value,
        model: document.getElementById('ai-model').value.trim(),
        apiKey: document.getElementById('ai-key').value.trim(),
        endpoint: document.getElementById('ai-endpoint').value.trim(),
        features: {
          desc: document.getElementById('ai-feat-desc').checked,
          chat: document.getElementById('ai-feat-chat').checked,
          seo: document.getElementById('ai-feat-seo').checked
        }
      };
      saveState();
      renderAdmin();
      showToast('AI configuration saved to localStorage!');
    }

    async function testAIConnection() {
      const key = document.getElementById('ai-key').value.trim();
      const provider = document.getElementById('ai-provider').value;
      const model = document.getElementById('ai-model').value.trim() || 'gemini-2.5-flash';
      const button = document.querySelector('button[onclick="testAIConnection()"]');
      if (!key) { showToast('Paste your API key first.', 'error'); return; }
      if (provider !== 'gemini') {
        showToast('Live connection testing is currently implemented for Google Gemini. Select Gemini to test it.', 'info');
        return;
      }
      const original = button ? button.innerHTML : '';
      if (button) { button.disabled = true; button.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Testing Gemini...'; }
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ contents: [{ parts: [{ text: 'Reply with exactly: Gemini API connection successful.' }] }] })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data?.error?.message || `HTTP ${response.status}`);
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!reply) throw new Error('Gemini returned no text. Check the selected model and API key permissions.');
        showToast('Gemini API connected successfully! You can now generate product descriptions.', 'success');
      } catch (error) {
        console.error('Gemini connection test failed:', error);
        showToast(`Gemini test failed: ${error.message || 'Network or API error'}`, 'error');
      } finally {
        if (button) { button.disabled = false; button.innerHTML = original; }
      }
    }

    async function generateAIDescription() {
      const name = document.getElementById('prod-name').value.trim();
      const category = document.getElementById('prod-category').value || 'General';
      const descEl = document.getElementById('prod-desc');
      const btn = document.getElementById('ai-desc-btn');

      if (!name) {
        showToast('Enter a Product Name first so AI can write a description.', 'info');
        document.getElementById('prod-name').focus();
        return;
      }

      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Generating...';

      const { provider, apiKey, model } = state.aiSettings;

      try {
        if (apiKey && provider === 'gemini') {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model || 'gemini-2.5-flash')}:generateContent?key=${encodeURIComponent(apiKey)}`;
          const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: `Write a catchy, concise 2-sentence e-commerce product description for "${name}" in the "${category}" category. Do not include quotes or markdown.`
                }]
              }]
            })
          });
          if (res.ok) {
            const data = await res.json();
            const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
            if (text) {
              descEl.value = text;
              showToast('Description generated with Gemini AI!');
              return;
            }
          }
        }

        // Smart fallback mock generator if no API key or CORS/network restriction
        await new Promise(r => setTimeout(r, 500));
        descEl.value = `Upgrade your ${category.toLowerCase()} collection with the ${name}. Thoughtfully crafted for modern performance, lasting comfort, and effortless everyday style.`;
        showToast(apiKey ? 'Used smart fallback description (check API key/CORS).' : 'AI smart mock description generated! Add an API key in Settings for live AI.', 'info');
      } catch (err) {
        descEl.value = `Discover the ${name} — a standout addition to our ${category.toLowerCase()} lineup combining sleek design with reliable daily functionality.`;
        showToast('Generated smart description (live API unreachable from browser).', 'info');
      } finally {
        btn.disabled = false;
        btn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> AI Auto-Fill Description';
      }
    }

    // ==================== EXPORT / IMPORT / RESET ====================
    function exportStoreData() {
      const payload = {
        exportedAt: new Date().toISOString(),
        categories: state.categories,
        products: state.products,
        orders: state.orders,
        aiSettings: state.aiSettings
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bundesshop-ai-backup.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Store data exported as JSON!');
    }

    function importStoreData(e) {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          if (Array.isArray(data.categories)) state.categories = data.categories;
          if (Array.isArray(data.products)) state.products = data.products;
          if (Array.isArray(data.orders)) state.orders = data.orders;
          if (data.aiSettings) state.aiSettings = { ...DEFAULT_AI_SETTINGS, ...data.aiSettings };
          saveState();
          renderAdmin();
          renderStorefront();
          showToast('Store data imported successfully!');
        } catch (err) {
          showToast('Invalid JSON file.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    }

    function resetDemoData() {
      state.categories = [...DEFAULT_CATEGORIES];
      state.products = [...DEFAULT_PRODUCTS];
      state.cart = [];
      state.orders = [];
      state.aiSettings = { ...DEFAULT_AI_SETTINGS };
      saveState();
      updateCartBadge();
      renderAdmin();
      renderStorefront();
      showToast('Demo data restored.', 'info');
    }

    // ==================== INTERACTIVE 3D PRODUCT VIEWER (THREE.JS) ====================
    const v3d = {
      scene: null,
      camera: null,
      renderer: null,
      productGroup: null,
      primaryMaterials: [],
      lights: {},
      rafId: null,
      autoRotate: true,
      wireframe: false,
      lightingMode: 'neon', // 'studio' | 'neon'
      isDragging: false,
      prevPointer: { x: 0, y: 0 },
      targetRot: { x: 0.25, y: 0.5 },
      currentRot: { x: 0.25, y: 0.5 },
      cameraZ: 5.2,
      cleanupFns: []
    };

    const FINISH_SWATCHES = ['#10b981', '#38bdf8', '#6366f1', '#f43f5e', '#f59e0b', '#e2e8f0', '#1e293b'];

    function open3DViewer(productId) {
      const product = state.products.find(p => p.id === productId);
      if (!product) return;

      if (typeof THREE === 'undefined') {
        showToast('Three.js failed to load. Please check your internet connection.', 'error');
        return;
      }

      // Populate sidebar info
      document.getElementById('v3d-category').textContent = product.category;
      document.getElementById('v3d-title').textContent = product.name;
      document.getElementById('v3d-title').dataset.productId = product.id;
      document.getElementById('v3d-price').textContent = formatMoney(product.price);
      document.getElementById('v3d-desc').textContent = product.description || '';

      const inStock = Number(product.stock) > 0;
      const stockEl = document.getElementById('v3d-stock');
      stockEl.textContent = inStock ? `${product.stock} in stock` : 'Out of stock';
      stockEl.className = `text-xs font-semibold ${inStock ? 'text-emerald-400' : 'text-rose-400'}`;

      const addBtn = document.getElementById('v3d-add-cart-btn');
      addBtn.disabled = !inStock;
      addBtn.className = inStock
        ? 'w-full py-3 rounded-xl neon-btn font-bold text-sm transition flex items-center justify-center gap-2'
        : 'w-full py-3 rounded-xl bg-slate-800 text-slate-500 font-semibold text-sm cursor-not-allowed flex items-center justify-center gap-2';
      addBtn.onclick = () => {
        if (inStock) addToCart(product.id);
      };

      // Build Color Finish Swatches
      const initialColor = product.color3d || '#10b981';
      const swatchColors = Array.from(new Set([initialColor, ...FINISH_SWATCHES]));
      document.getElementById('v3d-swatches').innerHTML = swatchColors.map(hex => `
        <button
          onclick="set3DColor('${hex}')"
          title="${hex}"
          class="w-7 h-7 rounded-full border-2 border-slate-600 hover:scale-110 transition shadow-md"
          style="background-color:${hex};"
        ></button>
      `).join('');

      // Reset viewer flags (default to Studio lighting)
      v3d.autoRotate = true;
      v3d.wireframe = false;
      v3d.lightingMode = 'studio';
      v3d.cameraZ = 5.2;
      v3d.targetRot = { x: 0.2, y: 0.45 };
      v3d.currentRot = { x: 0.2, y: 0.45 };
      update3DToolbarUI();

      // Show modal first so container has real dimensions
      document.getElementById('viewer3d-modal').classList.remove('hidden');

      init3DScene(product.model3d || 'cube', initialColor);
    }

    function init3DScene(preset, colorHex) {
      dispose3DScene();
      const wrap = document.getElementById('viewer3d-canvas-wrap');
      const width = wrap.clientWidth || 640;
      const height = wrap.clientHeight || 420;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0b0f17);
      scene.fog = new THREE.Fog(0x0b0f17, 8, 18);

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 1.1, v3d.cameraZ);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      wrap.innerHTML = '';
      wrap.appendChild(renderer.domElement);

      // Studio Lighting Rig
      const ambient = new THREE.AmbientLight(0xffffff, 0.65);
      const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
      keyLight.position.set(4, 6, 5);
      const rimLight = new THREE.PointLight(0x94a3b8, 1.1, 16);
      rimLight.position.set(-4, 2, -3);
      const fillLight = new THREE.PointLight(0x10b981, 0.55, 16);
      fillLight.position.set(3, -1, 3);
      scene.add(ambient, keyLight, rimLight, fillLight);
      v3d.lights = { ambient, keyLight, rimLight, fillLight };

      // Subtle Pedestal Floor
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(1.7, 1.85, 0.12, 48),
        new THREE.MeshStandardMaterial({ color: 0x131a26, metalness: 0.45, roughness: 0.55 })
      );
      pedestal.position.y = -1.3;
      scene.add(pedestal);

      // Build Procedural 3D Model
      v3d.primaryMaterials = [];
      const group = buildProceduralModel(preset, colorHex);
      scene.add(group);

      v3d.scene = scene;
      v3d.camera = camera;
      v3d.renderer = renderer;
      v3d.productGroup = group;

      // Pointer & Wheel Controls
      const dom = renderer.domElement;
      const onDown = (e) => {
        v3d.isDragging = true;
        const pt = e.touches ? e.touches[0] : e;
        v3d.prevPointer = { x: pt.clientX, y: pt.clientY };
      };
      const onMove = (e) => {
        if (!v3d.isDragging) return;
        const pt = e.touches ? e.touches[0] : e;
        const dx = pt.clientX - v3d.prevPointer.x;
        const dy = pt.clientY - v3d.prevPointer.y;
        v3d.targetRot.y += dx * 0.01;
        v3d.targetRot.x = Math.max(-0.9, Math.min(1.1, v3d.targetRot.x + dy * 0.008));
        v3d.prevPointer = { x: pt.clientX, y: pt.clientY };
      };
      const onUp = () => { v3d.isDragging = false; };
      const onWheel = (e) => {
        e.preventDefault();
        zoom3DCamera(e.deltaY * 0.003);
      };
      const onResize = () => {
        if (!v3d.renderer || !v3d.camera) return;
        const w = wrap.clientWidth || 640;
        const h = wrap.clientHeight || 420;
        v3d.camera.aspect = w / h;
        v3d.camera.updateProjectionMatrix();
        v3d.renderer.setSize(w, h);
      };

      dom.addEventListener('mousedown', onDown);
      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseup', onUp);
      dom.addEventListener('touchstart', onDown, { passive: true });
      window.addEventListener('touchmove', onMove, { passive: true });
      window.addEventListener('touchend', onUp);
      dom.addEventListener('wheel', onWheel, { passive: false });
      window.addEventListener('resize', onResize);

      v3d.cleanupFns = [
        () => dom.removeEventListener('mousedown', onDown),
        () => window.removeEventListener('mousemove', onMove),
        () => window.removeEventListener('mouseup', onUp),
        () => dom.removeEventListener('touchstart', onDown),
        () => window.removeEventListener('touchmove', onMove),
        () => window.removeEventListener('touchend', onUp),
        () => dom.removeEventListener('wheel', onWheel),
        () => window.removeEventListener('resize', onResize)
      ];

      // Animation Loop
      const animate = () => {
        v3d.rafId = requestAnimationFrame(animate);
        if (v3d.autoRotate && !v3d.isDragging) {
          v3d.targetRot.y += 0.008;
        }
        v3d.currentRot.x += (v3d.targetRot.x - v3d.currentRot.x) * 0.1;
        v3d.currentRot.y += (v3d.targetRot.y - v3d.currentRot.y) * 0.1;
        if (v3d.productGroup) {
          v3d.productGroup.rotation.x = v3d.currentRot.x;
          v3d.productGroup.rotation.y = v3d.currentRot.y;
          v3d.productGroup.position.y = Math.sin(Date.now() * 0.002) * 0.06;
        }
        v3d.camera.position.z += (v3d.cameraZ - v3d.camera.position.z) * 0.12;
        v3d.renderer.render(v3d.scene, v3d.camera);
      };
      animate();
    }

    function buildProceduralModel(preset, colorHex) {
      const group = new THREE.Group();
      const primaryMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        metalness: 0.35,
        roughness: 0.28,
        wireframe: v3d.wireframe
      });
      const darkMat = new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.55,
        roughness: 0.4,
        wireframe: v3d.wireframe
      });
      const accentMat = new THREE.MeshStandardMaterial({
        color: 0xe2e8f0,
        metalness: 0.8,
        roughness: 0.2,
        wireframe: v3d.wireframe
      });
      v3d.primaryMaterials.push(primaryMat);

      if (preset === 'headphones') {
        const band = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.11, 20, 48, Math.PI), primaryMat);
        band.position.y = 0.25;
        const leftCup = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.32, 32), darkMat);
        leftCup.rotation.z = Math.PI / 2;
        leftCup.position.set(-0.98, 0.05, 0);
        const rightCup = leftCup.clone();
        rightCup.position.x = 0.98;
        const leftCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 32), primaryMat);
        leftCap.rotation.z = Math.PI / 2;
        leftCap.position.set(-1.14, 0.05, 0);
        const rightCap = leftCap.clone();
        rightCap.position.x = 1.14;
        group.add(band, leftCup, rightCup, leftCap, rightCap);
      } else if (preset === 'smartwatch') {
        const band = new THREE.Mesh(new THREE.BoxGeometry(0.62, 2.25, 0.16), darkMat);
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.28), primaryMat);
        const screen = new THREE.Mesh(
          new THREE.BoxGeometry(0.76, 0.88, 0.04),
          new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x38bdf8, emissiveIntensity: 0.55, roughness: 0.1 })
        );
        screen.position.z = 0.14;
        const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.18, 16), accentMat);
        crown.rotation.z = Math.PI / 2;
        crown.position.set(0.52, 0.15, 0);
        group.add(band, body, screen, crown);
      } else if (preset === 'hoodie') {
        const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.52), primaryMat);
        torso.position.y = -0.1;
        const leftSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 1.15, 20), primaryMat);
        leftSleeve.position.set(-0.78, 0.02, 0);
        leftSleeve.rotation.z = 0.35;
        const rightSleeve = leftSleeve.clone();
        rightSleeve.position.x = 0.78;
        rightSleeve.rotation.z = -0.35;
        const hood = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.14, 16, 32), darkMat);
        hood.rotation.x = Math.PI / 2;
        hood.position.set(0, 0.7, -0.04);
        group.add(torso, leftSleeve, rightSleeve, hood);
      } else if (preset === 'lamp') {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.72, 0.18, 32), primaryMat);
        base.position.y = -0.9;
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.45, 20), accentMat);
        stem.position.y = -0.15;
        const shade = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.65, 32, 1, true), primaryMat);
        shade.material.side = THREE.DoubleSide;
        shade.position.y = 0.62;
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.2, 20, 20),
          new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfde047, emissiveIntensity: 0.9 })
        );
        bulb.position.y = 0.45;
        group.add(base, stem, shade, bulb);
      } else if (preset === 'mug') {
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.44, 1.45, 36), primaryMat);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.18, 36), darkMat);
        lid.position.y = 0.78;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.03, 12, 36), accentMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.68;
        group.add(body, lid, ring);
      } else if (preset === 'bag') {
        const pouch = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 0.55), primaryMat);
        const pocket = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.52, 0.14), darkMat);
        pocket.position.set(0, -0.12, 0.3);
        const strap = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.07, 14, 40, Math.PI), darkMat);
        strap.position.y = 0.28;
        const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.12), accentMat);
        buckle.position.set(0, 1.15, 0);
        group.add(pouch, pocket, strap, buckle);
      } else if (preset === 'sphere') {
        const orb = new THREE.Mesh(new THREE.SphereGeometry(0.92, 40, 40), primaryMat);
        const ring = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.05, 16, 64), accentMat);
        ring.rotation.x = 1.15;
        group.add(orb, ring);
      } else if (preset === 'torus') {
        const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.68, 0.22, 100, 16), primaryMat);
        group.add(knot);
      } else {
        const box = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.35, 1.35), primaryMat);
        const frame = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.42, 1.42), accentMat);
        frame.material.wireframe = true;
        group.add(box, frame);
      }

      return group;
    }

    function set3DColor(hex) {
      v3d.primaryMaterials.forEach(mat => mat.color.set(hex));
    }

    function toggle3DAutoRotate() {
      v3d.autoRotate = !v3d.autoRotate;
      update3DToolbarUI();
    }

    function toggle3DWireframe() {
      v3d.wireframe = !v3d.wireframe;
      if (v3d.productGroup) {
        v3d.productGroup.traverse(obj => {
          if (obj.isMesh && obj.material && !obj.material.emissiveIntensity) {
            obj.material.wireframe = v3d.wireframe;
          }
        });
      }
      update3DToolbarUI();
    }

    function toggle3DLighting() {
      v3d.lightingMode = v3d.lightingMode === 'studio' ? 'soft' : 'studio';
      const { ambient, keyLight, rimLight, fillLight } = v3d.lights;
      if (v3d.lightingMode === 'studio') {
        ambient.color.set(0xffffff);
        ambient.intensity = 0.65;
        keyLight.color.set(0xffffff);
        keyLight.intensity = 1.25;
        rimLight.color.set(0x94a3b8);
        rimLight.intensity = 1.1;
        fillLight.color.set(0x10b981);
        fillLight.intensity = 0.55;
      } else {
        ambient.color.set(0xe2e8f0);
        ambient.intensity = 0.85;
        keyLight.color.set(0xf8fafc);
        keyLight.intensity = 0.95;
        rimLight.color.set(0x64748b);
        rimLight.intensity = 0.9;
        fillLight.color.set(0x38bdf8);
        fillLight.intensity = 0.6;
      }
      update3DToolbarUI();
    }

    function reset3DCamera() {
      v3d.targetRot = { x: 0.2, y: 0.45 };
      v3d.cameraZ = 5.2;
    }

    function zoom3DCamera(delta) {
      v3d.cameraZ = Math.max(2.6, Math.min(8.5, v3d.cameraZ + delta));
    }

    function update3DToolbarUI() {
      const arBtn = document.getElementById('v3d-autorotate-btn');
      const wfBtn = document.getElementById('v3d-wireframe-btn');
      const ltLabel = document.getElementById('v3d-lighting-label');
      arBtn.className = v3d.autoRotate
        ? 'px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap surface-btn'
        : 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap bg-slate-800 hover:bg-slate-700 text-[#f8fafc] border border-slate-700';
      wfBtn.className = v3d.wireframe
        ? 'px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap surface-btn'
        : 'px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap bg-slate-800 hover:bg-slate-700 text-[#f8fafc] border border-slate-700';
      ltLabel.textContent = v3d.lightingMode === 'studio' ? 'Studio' : 'Soft';
    }

    function dispose3DScene() {
      if (v3d.rafId) cancelAnimationFrame(v3d.rafId);
      v3d.rafId = null;
      v3d.cleanupFns.forEach(fn => fn());
      v3d.cleanupFns = [];
      if (v3d.scene) {
        v3d.scene.traverse(obj => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach(m => m.dispose());
            else obj.material.dispose();
          }
        });
      }
      if (v3d.renderer) v3d.renderer.dispose();
      v3d.scene = null;
      v3d.camera = null;
      v3d.renderer = null;
      v3d.productGroup = null;
      v3d.primaryMaterials = [];
    }

    function close3DViewer() {
      document.getElementById('viewer3d-modal').classList.add('hidden');
      dispose3DScene();
    }

    // ==================== INIT ====================
    loadState();
    updateCartBadge();
    renderStorefront();
    const currencyPicker = document.getElementById('currency-select');
    if (currencyPicker) {
      currencyPicker.value = displayCurrency;
      currencyPicker.addEventListener('change', event => changeDisplayCurrency(event.target.value));
    }
    loadCurrencyRates();
