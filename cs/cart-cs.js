(function() {
    const DELIVERY_SMALL_CZK = 1770; // 300 zł (крісла, пуфи, табурети)
    const DELIVERY_LARGE_CZK = 2950; // 500 zł (дивани, кутові, ліжка)
    const STORAGE_KEY = 'slm_cart_cs_full_v2';
    const PHONE_WA = '48666688298';
    const EMAIL_TO = 'slmmeble2022@gmail.com';

    let cart = [];
    try { cart = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch(e) { cart = []; }
    let pendingProduct = null;

    function saveCart() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch(e) {}
        updateCartBadge();
    }

    function formatCzk(val) {
        return Math.round(Number(val) || 0).toLocaleString('cs-CZ') + ' Kč';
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
                cursor: grab; box-shadow: 0 6px 20px rgba(0,0,0,0.32);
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
                letter-spacing: 0.8px; transition: 0.2s;
            }
            .slm-add-btn:hover { background: #6e1632; }

            .slm-modal-overlay {
                position: fixed; inset: 0; background: rgba(0,0,0,0.75); z-index: 2200;
                display: none; align-items: center; justify-content: center; padding: 12px;
            }
            .slm-modal-overlay.open { display: flex; }
            .slm-modal-box {
                background: #fff; width: 100%; max-width: 580px; max-height: 92vh;
                border-radius: 8px; overflow: hidden; display: flex; flex-direction: column;
                box-shadow: 0 18px 45px rgba(0,0,0,0.45); font-family: 'Montserrat', Arial, sans-serif;
            }
            .slm-modal-head {
                background: #1B3022; color: #E8CC7D; padding: 14px 18px;
                display: flex; justify-content: space-between; align-items: center;
                font-weight: 800; text-transform: uppercase; font-size: 13px; letter-spacing: 0.8px;
            }
            .slm-modal-head button {
                background: none; border: none; color: #fff; font-size: 26px; line-height: 1; cursor: pointer;
            }
            .slm-modal-body { padding: 16px 18px; overflow-y: auto; flex: 1; font-size: 13px; color: #1A1A1A; }

            .slm-opt-group { margin-bottom: 13px; }
            .slm-opt-group label {
                display: block; font-size: 11px; font-weight: 800; text-transform: uppercase;
                color: #1B3022; margin-bottom: 5px; letter-spacing: 0.4px;
            }
            .slm-opt-group select, .slm-opt-group input, .slm-opt-group textarea {
                width: 100%; padding: 9px 11px; border: 1px solid #d5cfc4; border-radius: 4px;
                font-size: 13px; font-family: inherit; background: #fff; color: #1A1A1A; outline: none;
            }
            .slm-opt-group select:focus, .slm-opt-group input:focus, .slm-opt-group textarea:focus {
                border-color: #1B3022;
            }
            .slm-opt-product-bar {
                background: #F8F7F4; border: 1px solid #E2DDD3; border-radius: 5px;
                padding: 10px 12px; margin-bottom: 14px;
            }
            .slm-opt-product-bar strong { display: block; font-size: 13px; color: #1B3022; }
            .slm-opt-product-bar span { font-size: 12px; color: #8B1E41; font-weight: 700; }

            .slm-cart-item {
                display: flex; justify-content: space-between; align-items: flex-start;
                gap: 10px; padding: 11px 0; border-bottom: 1px solid #eee;
            }
            .slm-cart-item-title { font-weight: 800; font-size: 12.5px; color: #1A1A1A; }
            .slm-cart-item-opts { font-size: 11.5px; color: #4a4a4a; margin-top: 3px; line-height: 1.45; }
            .slm-cart-item-price { font-size: 12px; color: #1B3022; font-weight: 700; margin-top: 4px; }
            .slm-qty-wrap { display: flex; align-items: center; gap: 6px; flex-shrink: 0; }
            .slm-qty-btn {
                border: 1px solid #ccc; background: #f8f7f4; width: 26px; height: 26px;
                border-radius: 4px; cursor: pointer; font-weight: 800;
            }
            .slm-del-btn {
                border: none; background: none; color: #991b1b; font-size: 16px;
                cursor: pointer; padding: 0 4px;
            }

            .slm-checkout-form {
                margin-top: 14px; padding-top: 14px; border-top: 2px solid #EFECE6;
            }
            .slm-checkout-form h4 {
                font-size: 12px; font-weight: 800; text-transform: uppercase;
                color: #1B3022; margin-bottom: 10px; letter-spacing: 0.6px;
            }
            .slm-form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            @media (max-width: 520px) { .slm-form-row { grid-template-columns: 1fr; } }

            .slm-cart-summary {
                background: #F8F7F4; padding: 12px 18px; border-top: 1px solid #E2DDD3;
                font-size: 13px; line-height: 1.65;
            }
            .slm-cart-total { font-size: 16px; font-weight: 800; color: #1B3022; }
            .slm-modal-footer { padding: 12px 18px; display: flex; flex-direction: column; gap: 8px; background: #fff; border-top: 1px solid #eee; }
            .slm-btn-primary {
                background: #1B3022; color: #E8CC7D; border: none; padding: 13px;
                font-size: 12px; font-weight: 800; text-transform: uppercase;
                border-radius: 4px; cursor: pointer; letter-spacing: 0.8px;
            }
            .slm-btn-wa {
                background: #1e8e3e; color: #fff; border: none; padding: 13px;
                font-size: 12px; font-weight: 800; text-transform: uppercase;
                border-radius: 4px; cursor: pointer; letter-spacing: 0.6px;
            }
            .slm-btn-mail {
                background: #243E2C; color: #fff; border: none; padding: 11px;
                font-size: 11.5px; font-weight: 700; text-transform: uppercase;
                border-radius: 4px; cursor: pointer;
            }
            .slm-btn-clear {
                background: #fff; color: #8B1E41; border: 1px solid #8B1E41; padding: 8px;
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

        // Модальне вікно вибору опцій (ґудзики, ніжки, тканина)
        if (!document.getElementById('slm-options-overlay')) {
            const optOv = document.createElement('div');
            optOv.className = 'slm-modal-overlay';
            optOv.id = 'slm-options-overlay';
            optOv.innerHTML = `
                <div class="slm-modal-box">
                    <div class="slm-modal-head">
                        <span>Konfigurace nábytku</span>
                        <button type="button" id="slm-opt-close">×</button>
                    </div>
                    <div class="slm-modal-body">
                        <div class="slm-opt-product-bar">
                            <strong id="slm-opt-title"></strong>
                            <span id="slm-opt-price"></span>
                        </div>
                        <div class="slm-opt-group">
                            <label>Látka a barva čalounění</label>
                            <input type="text" id="slm-opt-fabric" value="Jako na hlavní fotografii" placeholder="Např. Samet zelený, Poso 47, nebo jako na fotce">
                        </div>
                        <div class="slm-opt-group">
                            <label>Barva a tvar nohou</label>
                            <select id="slm-opt-legs">
                                <option value="Jako na fotografii">Jako na fotografii</option>
                                <option value="Buk přírodní (světlé dřevo)">Buk přírodní (světlé dřevo)</option>
                                <option value="Černé dřevěné">Černé dřevěné</option>
                                <option value="Bílé dřevěné">Bílé dřevěné</option>
                                <option value="Ořech / Wenge (tmavé)">Ořech / Wenge (tmavé)</option>
                                <option value="Zlaté / chromované">Zlaté / chromované</option>
                            </select>
                        </div>
                        <div class="slm-opt-group">
                            <label>Knoflíky / prošívání</label>
                            <select id="slm-opt-buttons">
                                <option value="Knoflíky v barvě látky (standard)">Knoflíky v barvě látky (standard)</option>
                                <option value="Krystaly / kamínky">Krystaly / kamínky</option>
                                <option value="Bez knoflíků (hladké)">Bez knoflíků (hladké)</option>
                            </select>
                        </div>
                        <div class="slm-opt-group">
                            <label>Poznámka k provedení (volitelné)</label>
                            <textarea id="slm-opt-note" rows="2" placeholder="Např. strana rohu (levý/pravý), termín dodání..."></textarea>
                        </div>
                    </div>
                    <div class="slm-modal-footer">
                        <button type="button" class="slm-btn-primary" id="slm-opt-confirm">🛒 Přidat do košíku</button>
                    </div>
                </div>
            `;
            document.body.appendChild(optOv);
            optOv.addEventListener('click', (e) => { if (e.target === optOv) closeOptionsModal(); });
            document.getElementById('slm-opt-close').onclick = closeOptionsModal;
            document.getElementById('slm-opt-confirm').onclick = confirmAddToCart;
        }

        // Основне модальне вікно кошика + оформлення замовлення
        if (!document.getElementById('slm-cart-overlay')) {
            const ov = document.createElement('div');
            ov.className = 'slm-modal-overlay';
            ov.id = 'slm-cart-overlay';
            ov.innerHTML = `
                <div class="slm-modal-box">
                    <div class="slm-modal-head">
                        <span>Váš košík a objednávka (CZ)</span>
                        <button type="button" id="slm-cart-close">×</button>
                    </div>
                    <div class="slm-modal-body">
                        <div id="slm-cart-items"></div>
                        <div class="slm-checkout-form" id="slm-checkout-form">
                            <h4>Údaje pro doručení do Česka</h4>
                            <div class="slm-form-row">
                                <div class="slm-opt-group">
                                    <label>Jméno a příjmení *</label>
                                    <input type="text" id="slm-cs-name" placeholder="Jan Novák">
                                </div>
                                <div class="slm-opt-group">
                                    <label>Telefon *</label>
                                    <input type="tel" id="slm-cs-phone" placeholder="+420 ...">
                                </div>
                            </div>
                            <div class="slm-opt-group">
                                <label>Ulice a číslo popisné *</label>
                                <input type="text" id="slm-cs-street" placeholder="Např. Hlavní 123">
                            </div>
                            <div class="slm-form-row">
                                <div class="slm-opt-group">
                                    <label>Město *</label>
                                    <input type="text" id="slm-cs-city" placeholder="Praha / Brno / Ostrava">
                                </div>
                                <div class="slm-opt-group">
                                    <label>PSČ *</label>
                                    <input type="text" id="slm-cs-zip" placeholder="110 00">
                                </div>
                            </div>
                            <div class="slm-opt-group">
                                <label>Způsob platby</label>
                                <select id="slm-cs-payment">
                                    <option value="Dobírka (platba při převzetí řidiči)">Dobírka (platba při převzetí řidiči)</option>
                                    <option value="Bankovní převod předem">Bankovní převod předem</option>
                                </select>
                            </div>
                        </div>
                    </div>
                    <div class="slm-cart-summary" id="slm-cart-summary"></div>
                    <div class="slm-modal-footer" id="slm-cart-actions">
                        <button type="button" class="slm-btn-wa" id="slm-wa-order-btn">✅ Objednat přes WhatsApp</button>
                        <button type="button" class="slm-btn-mail" id="slm-mail-order-btn">✉️ Odeslat objednávku e-mailem</button>
                        <button type="button" class="slm-btn-clear" id="slm-clear-btn">Vyprázdnit košík</button>
                    </div>
                </div>
            `;
            document.body.appendChild(ov);
            ov.addEventListener('click', (e) => { if (e.target === ov) closeCartModal(); });
            document.getElementById('slm-cart-close').onclick = closeCartModal;
            document.getElementById('slm-clear-btn').onclick = () => { cart = []; saveCart(); renderCartModal(); };
            document.getElementById('slm-wa-order-btn').onclick = () => submitOrder('whatsapp');
            document.getElementById('slm-mail-order-btn').onclick = () => submitOrder('email');
        }
    }

    function openOptionsModal(prod) {
        pendingProduct = prod;
        document.getElementById('slm-opt-title').textContent = prod.title;
        document.getElementById('slm-opt-price').textContent = `${formatCzk(prod.price)} (+ doprava CZ ${formatCzk(prod.delivery)})`;
        document.getElementById('slm-opt-fabric').value = 'Jako na hlavní fotografii';
        document.getElementById('slm-opt-legs').selectedIndex = 0;
        document.getElementById('slm-opt-buttons').selectedIndex = 0;
        document.getElementById('slm-opt-note').value = '';
        document.getElementById('slm-options-overlay').classList.add('open');
    }

    function closeOptionsModal() {
        document.getElementById('slm-options-overlay').classList.remove('open');
        pendingProduct = null;
    }

    function confirmAddToCart() {
        if (!pendingProduct) return;
        const fabric = (document.getElementById('slm-opt-fabric').value || 'Jako na fotografii').trim();
        const legs = document.getElementById('slm-opt-legs').value;
        const buttons = document.getElementById('slm-opt-buttons').value;
        const note = (document.getElementById('slm-opt-note').value || '').trim();

        const key = `${pendingProduct.sku}|${fabric}|${legs}|${buttons}|${note}`;
        const existing = cart.find(i => i.key === key);
        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({
                key,
                sku: pendingProduct.sku,
                title: pendingProduct.title,
                price: pendingProduct.price,
                delivery: pendingProduct.delivery,
                fabric,
                legs,
                buttons,
                note,
                qty: 1
            });
        }
        saveCart();
        closeOptionsModal();
        openCartModal();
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
        const formEl = document.getElementById('slm-checkout-form');
        const sumEl = document.getElementById('slm-cart-summary');
        const actEl = document.getElementById('slm-cart-actions');

        if (!cart.length) {
            itemsEl.innerHTML = '<div style="text-align:center; padding:32px 10px; color:#666; font-weight:600;">Váš košík je zatím prázdný. Vyberte si nábytek z katalogu.</div>';
            formEl.style.display = 'none';
            sumEl.style.display = 'none';
            actEl.style.display = 'none';
            return;
        }

        formEl.style.display = 'block';
        sumEl.style.display = 'block';
        actEl.style.display = 'flex';

        let goodsTotal = 0;
        let deliveryTotal = 0;

        itemsEl.innerHTML = cart.map((item, idx) => {
            goodsTotal += item.price * item.qty;
            deliveryTotal += item.delivery * item.qty;
            return `
                <div class="slm-cart-item">
                    <div style="flex:1;">
                        <div class="slm-cart-item-title">${item.title}</div>
                        <div class="slm-cart-item-opts">
                            • Látka: ${item.fabric}<br>
                            • Nohy: ${item.legs}<br>
                            • Knoflíky: ${item.buttons}
                            ${item.note ? `<br>• Poznámka: ${item.note}` : ''}
                        </div>
                        <div class="slm-cart-item-price">${formatCzk(item.price)} + doprava CZ ${formatCzk(item.delivery)}</div>
                    </div>
                    <div class="slm-qty-wrap">
                        <button type="button" class="slm-qty-btn" onclick="window.SLM_CS_CART_QTY(${idx}, -1)">-</button>
                        <strong>${item.qty}</strong>
                        <button type="button" class="slm-qty-btn" onclick="window.SLM_CS_CART_QTY(${idx}, 1)">+</button>
                        <button type="button" class="slm-del-btn" title="Odstranit" onclick="window.SLM_CS_CART_DEL(${idx})">🗑</button>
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

    window.SLM_CS_CART_DEL = function(idx) {
        cart.splice(idx, 1);
        saveCart();
        renderCartModal();
    };

    function submitOrder(channel) {
        if (!cart.length) return;
        const name = (document.getElementById('slm-cs-name').value || '').trim();
        const phone = (document.getElementById('slm-cs-phone').value || '').trim();
        const street = (document.getElementById('slm-cs-street').value || '').trim();
        const city = (document.getElementById('slm-cs-city').value || '').trim();
        const zip = (document.getElementById('slm-cs-zip').value || '').trim();
        const payment = document.getElementById('slm-cs-payment').value;

        if (!name || !phone || !street || !city) {
            alert('Vyplňte prosím jméno, telefon, ulici a město pro doručení.');
            return;
        }

        let goodsTotal = 0, deliveryTotal = 0;
        const lines = cart.map((item, i) => {
            goodsTotal += item.price * item.qty;
            deliveryTotal += item.delivery * item.qty;
            return `${i + 1}. ${item.title} (${item.qty}x)\n   Látka: ${item.fabric} | Nohy: ${item.legs} | Knoflíky: ${item.buttons}${item.note ? ' | Pozn.: ' + item.note : ''}\n   Cena: ${formatCzk(item.price * item.qty)} + doprava ${formatCzk(item.delivery * item.qty)}`;
        });

        const text = `NOVÁ OBJEDNÁVKA SLM24.PL (CZ)\n\nZBOŽÍ:\n${lines.join('\n\n')}\n\nCELKEM K ÚHRADĚ: ${formatCzk(goodsTotal + deliveryTotal)}\n\nDORUČENÍ:\nJméno: ${name}\nTelefon: ${phone}\nAdresa: ${street}, ${zip} ${city}, ČR\nPlatba: ${payment}`;

        if (channel === 'whatsapp') {
            window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(text)}`, '_blank');
        } else {
            const subject = encodeURIComponent(`Objednávka SLM24.PL (CZ) – ${name}`);
            window.location.href = `mailto:${EMAIL_TO}?subject=${subject}&body=${encodeURIComponent(text)}`;
        }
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
                openOptionsModal({ sku, title, price, delivery });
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
