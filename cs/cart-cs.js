(function() {
    const CZK_RATE = 5.9;
    const DELIVERY_SMALL_CZK = 1770; // 300 zł (крісла, пуфи)
    const DELIVERY_LARGE_CZK = 2950; // 500 zł (дивани, кутові, ліжка)
    const STORAGE_KEY = 'slm_cart_cs_v1';

    let cart = [];
    try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e) { cart = []; }

    function saveCart() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch(e) {}
        updateCartBadge();
    }

    function formatCzk(val) {
        return Math.round(val).toLocaleString('cs-CZ') + ' Kč';
    }

    function getDeliveryForItem(title, category) {
        const text = ((title || '') + ' ' + (category || '')).toLowerCase();
        if (/naroż|naroz|sofa|sofy|pohovk|rohov|anton|pozzo|poso|łóżk|lozk|postel/i.test(text)) {
            return DELIVERY_LARGE_CZK;
        }
        return DELIVERY_SMALL_CZK;
    }

    function injectStyles() {
        if (document.getElementById('slm-cart-cs-styles')) return;
        const style = document.createElement('style');
        style.id = 'slm-cart-cs-styles';
        style.textContent = `
            .slm-floating-cart-btn {
                position: fixed !important; left: 14px; bottom: 16px; z-index: 800;
                background: #8B1E41; color: #fff; border: 2px solid #D4AF37;
                border-radius: 50px; padding: 11px 16px; font-weight: 800; font-size: 13px;
                cursor: grab; box-shadow: 0 6px 20px rgba(0,0,0,0.3);
                display: inline-flex; align-items: center; gap: 8px;
                user-select: none; touch-action: none;
            }
            .slm-floating-cart-btn .slm-badge {
                background: #fff; color: #8B1E41; border-radius: 50%;
                min-width: 22px; height: 22px; display: inline-flex;
                align-items: center; justify-content: center; font-size: 12px; font-weight: 900;
            }
            .slm-add-btn {
                background: #8B1E41; color: #fff; border: none; padding: 10px;
                font-size: 11px; font-weight: 700; text-transform: uppercase;
                cursor: pointer; border-radius: 3px; width: 100%; margin-top: 6px;
            }
            .slm-add-btn:hover { background: #6e1632; }
            .slm-cart-overlay {
                position: fixed; inset: 0; background: rgba(0,0,0,0.7); z-index: 2100;
                display: none; align-items: center; justify-content: center; padding: 14px;
            }
            .slm-cart-overlay.open { display: flex; }
            .slm-cart-box {
                background: #fff; width: 100%; max-width: 540px; max-height: 90vh;
                border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;
                box-shadow: 0 18px 40px rgba(0,0,0,0.4);
            }
            .slm-cart-head {
                background: #1B3022; color: #E8CC7D; padding: 14px 18px;
                display: flex; justify-content: space-between; align-items: center;
                font-weight: 800; text-transform: uppercase; font-size: 13px;
            }
            .slm-cart-head button { background: none; border: none; color: #fff; font-size: 24px; cursor: pointer; }
            .slm-cart-body { padding: 16px; overflow-y: auto; flex: 1; font-size: 13px; }
            .slm-cart-item {
                display: flex; justify-content: space-between; align-items: center;
                gap: 10px; padding: 10px 0; border-bottom: 1px solid #eee;
            }
            .slm-cart-item-title { font-weight: 700; font-size: 12px; color: #1A1A1A; }
            .slm-cart-item-sub { font-size: 11px; color: #5F5D58; margin-top: 2px; }
            .slm-qty-btn {
                border: 1px solid #ccc; background: #f8f7f4; width: 26px; height: 26px;
                border-radius: 4px; cursor: pointer; font-weight: 800;
            }
            .slm-cart-summary {
                background: #F8F7F4; padding: 12px 16px; border-top: 1px solid #E2DDD3;
                font-size: 13px; line-height: 1.7;
            }
            .slm-cart-total { font-size: 16px; font-weight: 800; color: #1B3022; }
            .slm-cart-actions { padding: 12px 16px; display: flex; flex-direction: column; gap: 8px; }
            .slm-wa-order-btn {
                background: #1e8e3e; color: #fff; border: none; padding: 13px;
                font-size: 12px; font-weight: 800; text-transform: uppercase;
                border-radius: 4px; cursor: pointer; text-align: center;
            }
            .slm-clear-btn {
                background: #fff; color: #8B1E41; border: 1px solid #8B1E41; padding: 9px;
                font-size: 11px; font-weight: 700; text-transform: uppercase; border-radius: 4px; cursor: pointer;
            }
        `;
        document.head.appendChild(style);
    }

    function ensureElements() {
        if (!document.querySelector('.slm-floating-cart-btn')) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'slm-floating-cart-btn';
            btn.innerHTML = '🛒 KOŠÍK <span class="slm-badge" id="slm-cart-count">0</span>';
            btn.addEventListener('click', openCartModal);
            document.body.appendChild(btn);
        }
        if (!document.getElementById('slm-cart-overlay')) {
            const ov = document.createElement('div');
            ov.className = 'slm-cart-overlay';
            ov.id = 'slm-cart-overlay';
            ov.innerHTML = `
                <div class="slm-cart-box">
                    <div class="slm-cart-head">
                        <span>Váš košík (CZ)</span>
                        <button type="button" id="slm-cart-close">×</button>
                    </div>
                    <div class="slm-cart-body" id="slm-cart-items"></div>
                    <div class="slm-cart-summary" id="slm-cart-summary"></div>
                    <div class="slm-cart-actions">
                        <button type="button" class="slm-wa-order-btn" id="slm-wa-order-btn">Objednat přes WhatsApp</button>
                        <button type="button" class="slm-clear-btn" id="slm-clear-btn">Vyprázdnit košík</button>
                    </div>
                </div>
            `;
            document.body.appendChild(ov);
            ov.addEventListener('click', (e) => { if (e.target === ov) closeCartModal(); });
            document.getElementById('slm-cart-close').onclick = closeCartModal;
            document.getElementById('slm-clear-btn').onclick = () => { cart = []; saveCart(); renderCartModal(); };
            document.getElementById('slm-wa-order-btn').onclick = sendOrderWhatsApp;
        }
    }

    function updateCartBadge() {
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const badge = document.getElementById('slm-cart-count');
        if (badge) badge.textContent = totalQty;
    }

    function openCartModal() {
        renderCartModal();
        document.getElementById('slm-cart-overlay').classList.add('open');
    }

    function closeCartModal() {
        document.getElementById('slm-cart-overlay').classList.remove('open');
    }

    function renderCartModal() {
        const itemsEl = document.getElementById('slm-cart-items');
        const sumEl = document.getElementById('slm-cart-summary');
        const waBtn = document.getElementById('slm-wa-order-btn');

        if (!cart.length) {
            itemsEl.innerHTML = '<div style="text-align:center; padding:30px; color:#666;">Váš košík je prázdný.</div>';
            sumEl.innerHTML = '';
            waBtn.style.display = 'none';
            return;
        }

        waBtn.style.display = 'block';
        let goodsTotal = 0;
        let deliveryTotal = 0;

        itemsEl.innerHTML = cart.map((item, idx) => {
            goodsTotal += item.price * item.qty;
            deliveryTotal += item.delivery * item.qty;
            return `
                <div class="slm-cart-item">
                    <div style="flex:1;">
                        <div class="slm-cart-item-title">${item.title}</div>
                        <div class="slm-cart-item-sub">${formatCzk(item.price)} + doprava CZ ${formatCzk(item.delivery)}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:6px;">
                        <button class="slm-qty-btn" onclick="window.SLM_CS_CART_QTY(${idx}, -1)">-</button>
                        <strong>${item.qty}</strong>
                        <button class="slm-qty-btn" onclick="window.SLM_CS_CART_QTY(${idx}, 1)">+</button>
                    </div>
                </div>
            `;
        }).join('');

        sumEl.innerHTML = `
            <div>Zboží celkem: <strong>${formatCzk(goodsTotal)}</strong></div>
            <div>Doprava do Česka: <strong>${formatCzk(deliveryTotal)}</strong></div>
            <div class="slm-cart-total">Celkem k úhradě: ${formatCzk(goodsTotal + deliveryTotal)}</div>
        `;
    }

    window.SLM_CS_CART_QTY = function(idx, delta) {
        if (!cart[idx]) return;
        cart[idx].qty += delta;
        if (cart[idx].qty <= 0) cart.splice(idx, 1);
        saveCart();
        renderCartModal();
    };

    function sendOrderWhatsApp() {
        if (!cart.length) return;
        let goodsTotal = 0, deliveryTotal = 0;
        const lines = cart.map(item => {
            goodsTotal += item.price * item.qty;
            deliveryTotal += item.delivery * item.qty;
            return `• ${item.title} (${item.qty}x) – ${formatCzk(item.price * item.qty)} + doprava ${formatCzk(item.delivery * item.qty)}`;
        });
        const msg = `Dobrý den! Chci objednat z SLM24.PL (CZ):\n${lines.join('\n')}\nCelkem s dopravou: ${formatCzk(goodsTotal + deliveryTotal)}`;
        window.open('https://wa.me/48666688298?text=' + encodeURIComponent(msg), '_blank');
    }

    function attachAddButtons() {
        document.querySelectorAll('.product-card').forEach(card => {
            if (card.querySelector('.slm-add-btn')) return;
            const body = card.querySelector('.card-body');
            if (!body) return;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'slm-add-btn';
            btn.textContent = '🛒 DO KOŠÍKU';
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const sku = card.dataset.sku || '';
                const title = card.dataset.title || 'Nábytek SLM';
                const price = parseFloat(card.dataset.price || '0') || 0;
                const delivery = parseFloat(card.dataset.delivery || '0') || getDeliveryForItem(title, card.dataset.category);
                const existing = cart.find(i => i.sku === sku && i.title === title);
                if (existing) existing.qty += 1;
                else cart.push({ sku, title, price, delivery, qty: 1 });
                saveCart();
                openCartModal();
            });
            body.appendChild(btn);
        });
    }

    function init() {
        injectStyles();
        ensureElements();
        updateCartBadge();
        attachAddButtons();
        const obs = new MutationObserver(attachAddButtons);
        obs.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
