// Повнофункціональний кошик для SLM24.pl (CZ) — Przelewy24 + Web3Forms

(function() {
    const P24_ENDPOINT = "https://clinquant-kulfi-c1fe39.netlify.app/.netlify/functions/p24-create";
    const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
    const WEB3FORMS_KEY = "0098b503-5538-4638-89ab-2a56dc296669";

    const CZK_RATE = 5.9;
    const DELIVERY_SMALL_CZK = 1770; // 300 zł
    const DELIVERY_LARGE_CZK = 2950; // 500 zł
    const CRYSTALS_EXTRA_CZK = 295;  // 50 zł
    const CART_KEY = "slm_cart_cs";

    function fmtCzk(val) {
        return Math.round(Number(val) || 0).toLocaleString("cs-CZ");
    }

    function getCzechDelivery(title, category) {
        const text = ((title || "") + " " + (category || "")).toLowerCase();
        if (/naroż|naroz|sofa|sofy|pohovk|rohov|anton|pozzo|poso|łóżk|lozk|postel/i.test(text)) {
            return DELIVERY_LARGE_CZK;
        }
        return DELIVERY_SMALL_CZK;
    }

    function initSLMCartCS() {
        let cart = [];
        try {
            cart = JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch (e) {
            cart = [];
        }

        // Повідомлення після успішного повернення з Przelewy24
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("payment") === "success") {
            alert("✅ Děkujeme za objednávku na SLM24.pl! Platba byla předána ke zpracování. Brzy se Vám ozveme.");
            urlParams.delete("payment");
            const cleanUrl = window.location.pathname + (urlParams.toString() ? "?" + urlParams.toString() : "");
            window.history.replaceState({}, document.title, cleanUrl);
        }

        const style = document.createElement("style");
        style.innerHTML = `
            #slm-top-cart { display: none !important; }
            .slm-prod-actions { margin-top: 10px; display: flex; flex-direction: column; gap: 8px; width: 100%; }
            .slm-qty-box { display: flex; align-items: center; justify-content: space-between; margin: 4px 0; font-size: 13px; color: #333; }
            .slm-qty-controls { display: flex; align-items: center; border: 1px solid #d5cdc2; border-radius: 4px; overflow: hidden; background: #fff; }
            .slm-qty-btn { background: #f4f2ee; border: none; width: 28px; height: 28px; font-size: 15px; font-weight: bold; cursor: pointer; color: #111; }
            .slm-qty-btn:hover { background: #e5e0d8; }
            .slm-qty-input { width: 36px; text-align: center; border: none; font-size: 13px; font-weight: bold; background: #fff; color: #111; }

            .slm-add-btn { width: 100%; background: #8B1E41; color: #fff; border: none; padding: 12px 8px; border-radius: 4px; font-weight: 700; cursor: pointer; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; transition: 0.2s; box-shadow: 0 4px 10px rgba(139, 30, 65, 0.2); }
            .slm-add-btn:hover { background: #6b1732; }

            .slm-ask-btn { width: 100%; background: transparent; color: #111; border: 1px solid #d5cdc2; padding: 9px; border-radius: 4px; font-size: 12px; font-weight: 600; cursor: pointer; transition: 0.2s; }
            .slm-ask-btn:hover { background: #f4f2ee; }

            .slm-modal-overlay { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 10000; justify-content: center; align-items: center; padding: 12px; box-sizing: border-box; }
            .slm-modal-box { background: #fff; width: 100%; max-width: 650px; border-radius: 4px; padding: 20px; max-height: 92vh; overflow-y: auto; box-shadow: 0 12px 35px rgba(0,0,0,0.35); position: relative; box-sizing: border-box; font-family: 'Montserrat', Arial, sans-serif; }
            .slm-input { width: 100%; padding: 10px; margin-bottom: 9px; border: 1px solid #d5cdc2; border-radius: 4px; font-size: 14px; box-sizing: border-box; outline: none; }
            .slm-input:focus { border-color: #8B1E41; }
            .slm-cart-item-edit select, .slm-cart-item-edit input { padding: 6px; font-size: 12px; border: 1px solid #ccc; border-radius: 4px; margin-top: 3px; width: 100%; box-sizing: border-box; }

            .slm-payment-box { background: #fbfaf8; border: 1px solid #e5e0d8; border-radius: 4px; padding: 12px; margin: 12px 0; }
            .slm-payment-option { display: flex; align-items: flex-start; gap: 10px; padding: 9px 10px; border: 1px solid #e2ddd3; border-radius: 4px; background: #fff; margin-bottom: 8px; cursor: pointer; transition: 0.2s; }
            .slm-payment-option:last-child { margin-bottom: 0; }
            .slm-payment-option:hover { border-color: #8B1E41; }
            .slm-payment-option input[type="radio"] { margin-top: 3px; accent-color: #8B1E41; transform: scale(1.15); cursor: pointer; }
            .slm-payment-title { font-size: 13px; font-weight: 700; color: #111; display: block; }
            .slm-payment-sub { font-size: 11px; color: #666; display: block; margin-top: 2px; }

            .slm-consent-box { display: flex; align-items: flex-start; gap: 9px; margin: 12px 0 14px; font-size: 11.5px; color: #333; line-height: 1.45; cursor: pointer; }
            .slm-consent-box input[type="checkbox"] { margin-top: 2px; accent-color: #1B3022; transform: scale(1.15); cursor: pointer; flex-shrink: 0; }
            .slm-consent-box a { color: #1B3022; font-weight: 700; text-decoration: underline; }

            .slm-floating-cart-btn { position: fixed; bottom: 65px; right: 18px; left: auto; background: #8B1E41; color: #fff; border: none; border-radius: 4px; padding: 14px 22px; font-weight: 700; font-size: 14px; cursor: pointer; z-index: 900; box-shadow: 0 6px 18px rgba(139, 30, 65, 0.4); display: flex; align-items: center; gap: 8px; text-transform: uppercase; letter-spacing: 1px; transition: 0.2s; }
            .slm-floating-cart-btn:hover { background: #6b1732; transform: translateY(-2px); }
            .slm-cart-badge { background: #fff; color: #8B1E41; border-radius: 50%; padding: 2px 8px; font-size: 13px; font-weight: 800; }
        `;
        document.head.appendChild(style);

        const floatBtn = document.createElement("button");
        floatBtn.className = "slm-floating-cart-btn";
        floatBtn.innerHTML = `🛒 Košík <span class="slm-cart-badge" id="slm-cart-badge">0</span>`;
        floatBtn.addEventListener("click", () => {
            syncCartWithDatabase();
            saveAndRenderCart();
            document.getElementById("slm-cart-modal").style.display = "flex";
        });
        document.body.appendChild(floatBtn);

        const cartModal = document.createElement("div");
        cartModal.className = "slm-modal-overlay";
        cartModal.id = "slm-cart-modal";
        cartModal.innerHTML = `
            <div class="slm-modal-box">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e0d8; padding-bottom:10px; margin-bottom:15px;">
                    <h2 style="margin:0; color:#8B1E41; font-size:18px; text-transform:uppercase; letter-spacing:1px;">🛒 Váš košík</h2>
                    <div style="display:flex; align-items:center; gap:12px;">
                        <button type="button" id="slm-clear-cart" style="background:none; border:1px solid #ff4d4d; color:#ff4d4d; padding:4px 8px; border-radius:4px; font-size:12px; cursor:pointer;">Vyprázdnit košík</button>
                        <span id="slm-close-cart" style="cursor:pointer; font-size:26px; font-weight:bold; color:#888;">×</span>
                    </div>
                </div>
                <div id="slm-cart-items"></div>
                <div id="slm-cart-summary" style="text-align:right; font-size:18px; font-weight:bold; color:#111; margin:15px 0; display:none;">
                    Celkem k úhradě: <span id="slm-total-price" style="color:#8B1E41;">0</span> Kč
                </div>
                <div id="slm-checkout-form" style="display:none; border-top:1px solid #e5e0d8; padding-top:15px;">
                    <h3 style="margin:0 0 10px 0; font-size:14px; color:#333; text-transform:uppercase;">Údaje pro doručení do Česka:</h3>

                    <input type="text" id="slm-name" class="slm-input" placeholder="* Jméno a příjmení" required>

                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="tel" id="slm-phone" class="slm-input" placeholder="* Telefon (+420...)" style="flex:1;" required>
                        <input type="email" id="slm-email" class="slm-input" placeholder="* Váš e-mail" style="flex:1;" required>
                    </div>

                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="text" id="slm-street" class="slm-input" placeholder="* Ulice" style="flex:2;" required>
                        <input type="text" id="slm-house" class="slm-input" placeholder="* Č. popisné" style="flex:1;" required>
                    </div>
                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="text" id="slm-zip" class="slm-input" placeholder="* PSČ" style="flex:1;" required>
                        <input type="text" id="slm-city" class="slm-input" placeholder="* Město" style="flex:2;" required>
                    </div>

                    <textarea id="slm-notes" class="slm-input" placeholder="Poznámky k objednávce (např. patro, další přání)" style="height:50px;"></textarea>

                    <div class="slm-payment-box">
                        <label style="font-size:13px; font-weight:800; color:#1B3022; display:block; margin-bottom:8px; text-transform:uppercase;">Vyberte způsob platby:</label>
                        <label class="slm-payment-option">
                            <input type="radio" name="slm-payment-method" value="p24" checked>
                            <div>
                                <span class="slm-payment-title">💳 Zaplatit nyní (Przelewy24 / Karta / Online platba)</span>
                                <span class="slm-payment-sub">Bezpečná a okamžitá online platba</span>
                            </div>
                        </label>
                        <label class="slm-payment-option">
                            <input type="radio" name="slm-payment-method" value="cod">
                            <div>
                                <span class="slm-payment-title">🚚 Platba při převzetí (Dobírka)</span>
                                <span class="slm-payment-sub">Platba v hotovosti přímo řidiči při doručení</span>
                            </div>
                        </label>
                    </div>

                    <label class="slm-consent-box">
                        <input type="checkbox" id="slm-terms-check">
                        <span>* Souhlasím s <a href="regulamin.html" target="_blank">Obchodními podmínkami</a> a <a href="../polityka-prywatnosci.html" target="_blank">Zásadami ochrany osobních údajů</a> a beru na vědomí, že nábytek vyráběný na individuální zakázku nelze vrátit do 14 dnů bez udání důvodu.</span>
                    </label>

                    <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
                        <button type="button" id="slm-order-buy" style="flex:2; min-width:220px; background:#1B3022; color:#E8CC7D; border:2px solid #D4AF37; padding:15px; border-radius:4px; font-weight:800; cursor:pointer; font-size:13px; text-transform:uppercase; letter-spacing:1px;">✅ KOUPIT A ZAPLATIT</button>
                        <button type="button" id="slm-order-whatsapp" style="flex:1; min-width:150px; background:#25D366; color:#fff; border:none; padding:15px; border-radius:4px; font-weight:700; cursor:pointer; font-size:12px; text-transform:uppercase; letter-spacing:0.5px;">📲 Odeslat WhatsApp</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(cartModal);

        const askModal = document.createElement("div");
        askModal.className = "slm-modal-overlay";
        askModal.id = "slm-ask-modal";
        askModal.innerHTML = `
            <div class="slm-modal-box" style="max-width:420px;">
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #e5e0d8; padding-bottom:10px; margin-bottom:12px;">
                    <h3 style="margin:0; color:#8B1E41; font-size:16px; text-transform:uppercase;">Zeptat se na produkt</h3>
                    <span id="slm-close-ask" style="cursor:pointer; font-size:24px; font-weight:bold; color:#888;">×</span>
                </div>
                <p id="slm-ask-prod-name" style="font-weight:bold; color:#333; margin:0 0 12px 0; font-size:13px;"></p>
                <input type="email" id="slm-ask-email" class="slm-input" placeholder="* Váš e-mail">
                <input type="tel" id="slm-ask-phone" class="slm-input" placeholder="Telefon (volitelné)">
                <textarea id="slm-ask-question" class="slm-input" placeholder="* Váš dotaz..." style="height:80px;"></textarea>
                <div style="display:flex; gap:8px;">
                    <button type="button" id="slm-send-ask-email" style="flex:1; background:#8B1E41; color:#fff; border:none; padding:12px; border-radius:4px; font-weight:bold; cursor:pointer; text-transform:uppercase;">E-mail</button>
                    <button type="button" id="slm-send-ask-wa" style="flex:1; background:#25D366; color:#fff; border:none; padding:12px; border-radius:4px; font-weight:bold; cursor:pointer; text-transform:uppercase;">WhatsApp</button>
                </div>
            </div>
        `;
        document.body.appendChild(askModal);

        function clearAskForm() {
            document.getElementById("slm-ask-email").value = "";
            document.getElementById("slm-ask-phone").value = "";
            document.getElementById("slm-ask-question").value = "";
        }

        function clearCartAfterOrder() {
            cart = [];
            localStorage.removeItem(CART_KEY);
            saveAndRenderCart();
            document.getElementById("slm-cart-modal").style.display = "none";
        }

        function extractPriceNumber(str) {
            if (!str) return 0;
            const val = parseFloat(String(str).replace(/[^\d.,]/g, "").replace(",", "."));
            return isNaN(val) ? 0 : val;
        }

        function extractSku(text, fallbackIndex) {
            if (!text) return "#00" + (fallbackIndex + 1);
            const match = String(text).match(/#\s*\d+/);
            return match ? match[0].replace(/\s+/g, "") : "#00" + (fallbackIndex + 1);
        }

        function getButtonsMode(title, category) {
            const text = ((title || "") + " " + (category || "")).toLowerCase();
            if (/narożnik|naroznik|rohov|anton|pozzo|poso|łóżk|lozk|postel/i.test(text)) {
                return "none";
            }
            if (/chesterfield|chester/i.test(text)) {
                return "chester";
            }
            return "full";
        }

        function syncCartWithDatabase() {
            if (!window.allProducts || !Array.isArray(window.allProducts) || window.allProducts.length === 0) return;
            cart.forEach((item, idx) => {
                const sku = item.cardId || extractSku(item.name, idx);
                const matched = window.allProducts.find((p, pIdx) => extractSku(p.name || p.title || "", pIdx) === sku);
                if (matched) {
                    const dbCarryPln = extractPriceNumber(matched.carryPrice);
                    if (dbCarryPln > 0 && (!item.carryPrice || item.carryPrice === 0)) {
                        item.carryPrice = Math.round(dbCarryPln * CZK_RATE);
                    }
                    item.buttonsMode = getButtonsMode(matched.name || matched.title || item.name, matched.category);
                    if (!item.baseDeliveryPrice || item.baseDeliveryPrice === 0) {
                        const czDel = getCzechDelivery(matched.name || matched.title || item.name, matched.category);
                        item.baseDeliveryPrice = czDel;
                        item.currentDeliveryVal = czDel;
                    }
                } else if (!item.buttonsMode) {
                    item.buttonsMode = getButtonsMode(item.name, "");
                }
                item.springVal = 0;
                item.spring = "Vlnitá pružina (ve standardu)";
            });
        }

        function enhanceProductCards() {
            const cards = document.querySelectorAll("#product-list .product-card");
            cards.forEach((card, index) => {
                if (card.dataset.slmEnhanced === "true") return;
                card.dataset.slmEnhanced = "true";

                const titleEl = card.querySelector(".card-title");
                const priceEl = card.querySelector(".card-price");
                const oldBtn = card.querySelector(".card-order-btn");

                const title = titleEl ? titleEl.innerText.trim() : ("#" + String(index + 1).padStart(3, "0") + " Nábytek SLM24");
                const sku = extractSku(title, index);

                let basePrice = extractPriceNumber(card.dataset.price) || (priceEl ? extractPriceNumber(priceEl.innerText) : 5000);
                if (oldBtn) oldBtn.style.display = "none";

                const actionsDiv = document.createElement("div");
                actionsDiv.className = "slm-prod-actions";
                actionsDiv.innerHTML = `
                    <div class="slm-qty-box">
                        <span style="font-weight:bold;">Množství (ks):</span>
                        <div class="slm-qty-controls">
                            <button type="button" class="slm-qty-btn slm-minus">-</button>
                            <input type="text" class="slm-qty-input" value="1" readonly>
                            <button type="button" class="slm-qty-btn slm-plus">+</button>
                        </div>
                    </div>
                    <button type="button" class="slm-add-btn">🛒 Do košíku (<span class="slm-live-price">${fmtCzk(basePrice)}</span> Kč)</button>
                    <button type="button" class="slm-ask-btn">✉️ Zeptat se na produkt</button>
                `;

                actionsDiv.addEventListener("click", e => e.stopPropagation());
                (card.querySelector(".card-body") || card).appendChild(actionsDiv);

                const qtyInput = actionsDiv.querySelector(".slm-qty-input");
                const livePriceEl = actionsDiv.querySelector(".slm-live-price");

                function updateCardPrice() {
                    const qty = parseInt(qtyInput.value) || 1;
                    livePriceEl.innerText = fmtCzk(basePrice * qty);
                }

                actionsDiv.querySelector(".slm-minus").addEventListener("click", (e) => {
                    e.stopPropagation();
                    if (parseInt(qtyInput.value) > 1) { qtyInput.value = parseInt(qtyInput.value) - 1; updateCardPrice(); }
                });

                actionsDiv.querySelector(".slm-plus").addEventListener("click", (e) => {
                    e.stopPropagation();
                    qtyInput.value = parseInt(qtyInput.value) + 1; updateCardPrice();
                });

                actionsDiv.querySelector(".slm-add-btn").addEventListener("click", (e) => {
                    e.stopPropagation();

                    const currentTitle = (card.querySelector(".card-title")?.innerText || card.dataset.title || title).trim();
                    let deliveryPrice = extractPriceNumber(card.dataset.delivery) || getCzechDelivery(currentTitle, card.dataset.category);
                    let carryPrice = 0;
                    let cat = card.dataset.category || "";

                    if (window.allProducts && Array.isArray(window.allProducts)) {
                        const matched = window.allProducts.find((p, pIdx) => extractSku(p.name || p.title || "", pIdx) === sku);
                        if (matched) {
                            const dbCarryPln = extractPriceNumber(matched.carryPrice);
                            if (dbCarryPln > 0) carryPrice = Math.round(dbCarryPln * CZK_RATE);
                            cat = matched.category || cat;
                        }
                    }

                    const bMode = getButtonsMode(currentTitle, cat);
                    let defaultButtons = "Vzor A";
                    if (bMode === "none") defaultButtons = "Netýká se";
                    if (bMode === "chester") defaultButtons = "Knoflíky v barvě látky (v ceně)";

                    cart.push({
                        name: currentTitle,
                        cardId: sku,
                        buttonsMode: bMode,
                        basePrice: basePrice,
                        baseDeliveryPrice: deliveryPrice,
                        currentDeliveryVal: deliveryPrice,
                        carryPrice: carryPrice,
                        carryVal: 0,
                        carryDesc: "Bez výnosu (0 Kč)",
                        qty: parseInt(qtyInput.value) || 1,
                        springVal: 0,
                        spring: "Vlnitá pružina (ve standardu)",
                        leg: "1",
                        buttons: defaultButtons,
                        fabric: "Jako na fotografii"
                    });

                    qtyInput.value = 1;
                    updateCardPrice();
                    saveAndRenderCart();
                    document.getElementById("slm-cart-modal").style.display = "flex";
                });

                actionsDiv.querySelector(".slm-ask-btn").addEventListener("click", (e) => {
                    e.stopPropagation();
                    clearAskForm();
                    const currentTitle = (card.querySelector(".card-title")?.innerText || title).trim();
                    document.getElementById("slm-ask-prod-name").innerText = `Produkt (${sku}): ${currentTitle}`;
                    document.getElementById("slm-ask-modal").style.display = "flex";
                });
            });
        }

        setInterval(enhanceProductCards, 500);

        function saveAndRenderCart() {
            syncCartWithDatabase();
            cart = cart.filter(item => item && item.name && !isNaN(parseFloat(item.basePrice)));

            let totalSum = 0, totalQty = 0;

            cart.forEach((item, idx) => {
                const base = parseFloat(item.basePrice) || 0;
                const crExtra = (item.buttons && item.buttons.includes("+" + CRYSTALS_EXTRA_CZK)) ? CRYSTALS_EXTRA_CZK : 0;
                const carry = parseFloat(item.carryVal) || 0;

                let delivery = 0;
                if (item.baseDeliveryPrice > 0) {
                    delivery = (item.currentDeliveryVal !== undefined && item.currentDeliveryVal !== null)
                        ? parseFloat(item.currentDeliveryVal)
                        : parseFloat(item.baseDeliveryPrice);
                }

                item.unitPrice = base + crExtra + carry + delivery;
                item.qty = parseInt(item.qty) || 1;
                item.totalPrice = item.unitPrice * item.qty;
                if (!item.cardId) item.cardId = extractSku(item.name, idx);

                totalSum += item.totalPrice;
                totalQty += item.qty;
            });

            localStorage.setItem(CART_KEY, JSON.stringify(cart));
            const badge = document.getElementById("slm-cart-badge");
            if (badge) badge.innerText = totalQty;

            const container = document.getElementById("slm-cart-items");
            const form = document.getElementById("slm-checkout-form");
            const summary = document.getElementById("slm-cart-summary");

            if (cart.length === 0) {
                container.innerHTML = "<p style='color:#777; text-align:center; padding:18px 0;'>Váš košík je prázdný.</p>";
                form.style.display = "none"; summary.style.display = "none"; return;
            }

            form.style.display = "block"; summary.style.display = "block";
            document.getElementById("slm-total-price").innerText = fmtCzk(totalSum);

            container.innerHTML = cart.map((item, i) => {
                const displayTitle = item.name.includes(item.cardId) ? item.name : `<span style="color:#8B1E41;">[${item.cardId}]</span> ${item.name}`;
                const bMode = item.buttonsMode || getButtonsMode(item.name, "");

                let buttonsHtml = "";
                if (bMode === "full") {
                    const opts = ['Vzor A','Vzor B','Vzor C','Vzor D','Vzor E','Vzor F',`Krystaly (+${CRYSTALS_EXTRA_CZK} Kč)`];
                    buttonsHtml = `
                        <div>
                            <b>🔘 Prošívání / Knoflíky:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'buttons', this.value)">
                                ${opts.map(b => `<option value="${b}" ${item.buttons === b ? 'selected' : ''}>${b}</option>`).join('')}
                            </select>
                        </div>`;
                } else if (bMode === "chester") {
                    const opts = ['Knoflíky v barvě látky (v ceně)', `Krystaly (+${CRYSTALS_EXTRA_CZK} Kč)`];
                    buttonsHtml = `
                        <div>
                            <b>🔘 Typ knoflíků:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'buttons', this.value)">
                                ${opts.map(b => `<option value="${b}" ${item.buttons === b ? 'selected' : ''}>${b}</option>`).join('')}
                            </select>
                        </div>`;
                } else {
                    buttonsHtml = `
                        <div>
                            <b>🔘 Prošívání / Knoflíky:</b><br>
                            <span style="font-size:11px; color:#888; font-style:italic; display:block; padding-top:6px;">Netýká se</span>
                        </div>`;
                }

                return `
                <div class="slm-cart-item-edit" style="border-bottom:1px solid #e5e0d8; padding:12px 0;">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px; margin-bottom:8px;">
                        <strong style="font-size:13px; color:#111; line-height:1.35; text-transform:uppercase;">${displayTitle}</strong>
                        <button type="button" onclick="window.slmRemoveItem(${i})" style="background:#ff4d4d; color:#fff; border:none; border-radius:4px; padding:4px 8px; cursor:pointer; font-weight:bold;">×</button>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:8px; font-size:11px; color:#555; background:#fbfaf8; padding:10px; border-radius:4px; border:1px solid #e5e0d8;">
                        <div>
                            <b>🪑 Provedení sedáku:</b><br>
                            <span style="font-size:11px; color:#10b981; padding:5px 6px; display:block; border:1px solid #a7f3d0; border-radius:4px; margin-top:3px; background:#ecfdf5; font-weight:bold;">Vlnitá pružina (v ceně)</span>
                        </div>
                        <div>
                            <b>🦵 Barva / Nožka (1–6):</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'leg', this.value)">
                                ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${item.leg == n ? 'selected' : ''}>Nožka č. ${n}</option>`).join('')}
                            </select>
                        </div>
                        ${buttonsHtml}
                        <div>
                            <b>🎨 Látka / Barva:</b><br>
                            <input type="text" value="${item.fabric || 'Jako na fotografii'}" onchange="window.slmUpdateCartItem(${i}, 'fabric', this.value)">
                        </div>
                        <div>
                            <b>🚚 Doprava do ČR:</b><br>
                            ${item.baseDeliveryPrice > 0 ? `
                            <select onchange="window.slmUpdateCartItem(${i}, 'delivery', this.value)" style="border-color:#8B1E41; font-weight:bold; color:#8B1E41; background:#fdf5f7;">
                                <option value="${item.baseDeliveryPrice}" ${item.currentDeliveryVal > 0 ? 'selected' : ''}>Doprava ČR (+${fmtCzk(item.baseDeliveryPrice)} Kč)</option>
                                <option value="0" ${item.currentDeliveryVal === 0 ? 'selected' : ''}>Osobní odběr (0 Kč)</option>
                            </select>
                            ` : `<span style="font-size:11px; color:#10b981; padding:5px 6px; display:block; border:1px solid #10b981; border-radius:4px; margin-top:3px; background:#ecfdf5; font-weight:bold;">Zdarma (0 Kč)</span>`}
                        </div>
                        <div>
                            <b>💪 Výnos do bytu:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'carryVal', this.value)" ${!item.carryPrice || item.carryPrice <= 0 ? 'disabled' : ''}>
                                ${item.carryPrice > 0 ? `
                                    <option value="0" ${item.carryVal == 0 ? 'selected' : ''}>Bez výnosu (0 Kč)</option>
                                    <option value="${item.carryPrice}" ${item.carryVal == item.carryPrice ? 'selected' : ''}>S výnosem (+${fmtCzk(item.carryPrice)} Kč)</option>
                                ` : `<option value="0">Bez možnosti (0 Kč)</option>`}
                            </select>
                        </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px;">
                        <div>
                            Množství:
                            <button type="button" onclick="window.slmChangeQty(${i}, -1)" style="padding:2px 8px; cursor:pointer; background:#e5e0d8; border:none; border-radius:3px;">-</button>
                            <b style="margin:0 6px;">${item.qty} ks</b>
                            <button type="button" onclick="window.slmChangeQty(${i}, 1)" style="padding:2px 8px; cursor:pointer; background:#e5e0d8; border:none; border-radius:3px;">+</button>
                        </div>
                        <div>
                            <span style="color:#666; font-size:11px; margin-right:6px;">(${fmtCzk(item.basePrice)} Kč + ${item.currentDeliveryVal > 0 ? fmtCzk(item.currentDeliveryVal) + ' Kč doprava' : '0 Kč doprava'})</span>
                            <b style="color:#8B1E41; font-size:15px;">${fmtCzk(item.totalPrice)} Kč</b>
                        </div>
                    </div>
                </div>`;
            }).join("");
        }

        window.slmUpdateCartItem = function(index, field, value) {
            if (!cart[index]) return;
            if (field === "carryVal") {
                cart[index].carryVal = parseFloat(value) || 0;
                cart[index].carryDesc = value > 0 ? `S výnosem (+${fmtCzk(value)} Kč)` : "Bez výnosu (0 Kč)";
            } else if (field === "delivery") {
                cart[index].currentDeliveryVal = parseFloat(value) || 0;
            } else {
                cart[index][field] = value;
            }
            saveAndRenderCart();
        };

        window.slmChangeQty = function(index, delta) {
            if (cart[index] && cart[index].qty + delta >= 1) {
                cart[index].qty += delta; saveAndRenderCart();
            }
        };

        window.slmRemoveItem = function(index) {
            cart.splice(index, 1); saveAndRenderCart();
        };

        document.getElementById("slm-clear-cart").addEventListener("click", () => {
            if (confirm("Opravdu chcete vyprázdnit celý košík?")) {
                cart = []; localStorage.removeItem(CART_KEY); saveAndRenderCart();
            }
        });

        document.getElementById("slm-close-cart").addEventListener("click", () => {
            document.getElementById("slm-cart-modal").style.display = "none";
        });

        document.getElementById("slm-close-ask").addEventListener("click", () => {
            document.getElementById("slm-ask-modal").style.display = "none";
        });

        function buildOrderMessage() {
            const name = document.getElementById("slm-name").value.trim();
            const phone = document.getElementById("slm-phone").value.trim();
            const email = document.getElementById("slm-email").value.trim();
            const street = document.getElementById("slm-street").value.trim();
            const house = document.getElementById("slm-house").value.trim();
            const zip = document.getElementById("slm-zip").value.trim();
            const city = document.getElementById("slm-city").value.trim();
            const notes = document.getElementById("slm-notes").value.trim();
            const termsOk = document.getElementById("slm-terms-check").checked;

            const payRadio = document.querySelector('input[name="slm-payment-method"]:checked');
            const payCode = payRadio ? payRadio.value : "p24";
            const paymentLabel = payCode === "p24"
                ? "Zaplatit nyní (Przelewy24 / Karta / Online platba)"
                : "Platba při převzetí (Dobírka u řidiče)";

            if (!name || !phone || !email || !street || !house || !zip || !city) {
                alert("Vyplňte prosím všechna povinná pole (Jméno, Telefon, E-mail a úplnou Adresu)!");
                return null;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Zadejte prosím platný e-mail (např. jan@gmail.com)!");
                return null;
            }
            if (!termsOk) {
                alert("Před odesláním objednávky prosím potvrďte souhlas s Obchodními podmínkami.");
                return null;
            }

            const fullAddress = `${street} ${house}, ${zip} ${city}, ČR`;
            const sessionId = `SLM-CZ-${Date.now()}`;
            let total = 0;
            let itemsText = cart.map((item, idx) => {
                total += item.totalPrice;
                const deliveryText = item.baseDeliveryPrice > 0
                    ? (item.currentDeliveryVal > 0 ? `Doprava ČR (+${fmtCzk(item.currentDeliveryVal)} Kč)` : `Osobní odběr (0 Kč)`)
                    : "Doprava zdarma";

                return `${idx + 1}. [${item.cardId}] *${item.name}*\n` +
                       `   - Množství: ${item.qty} ks x ${fmtCzk(item.unitPrice)} Kč = ${fmtCzk(item.totalPrice)} Kč\n` +
                       `   - 🪑 Sedák: Vlnitá pružina (ve standardu)\n` +
                       `   - 🦵 Nožka č.: ${item.leg}\n` +
                       `   - 🔘 Knoflíky / Prošívání: ${item.buttonsMode === "none" ? "Netýká se" : item.buttons}\n` +
                       `   - 🎨 Látka / barva: ${item.fabric || "Jako na fotografii"}\n` +
                       `   - 🚚 Doprava: ${deliveryText}\n` +
                       `   - 💪 Výnos: ${item.carryDesc}`;
            }).join("\n\n");

            const fullMsg = `NOVÁ OBJEDNÁVKA (${sessionId}) [CZ] - SLM24.PL\n========================\n` +
                            `OBJEDNANÉ PRODUKTY:\n${itemsText}\n\n` +
                            `CELKEM K ÚHRADĚ: ${fmtCzk(total)} Kč\n` +
                            `ZPŮSOB PLATBY: ${paymentLabel}\n========================\n` +
                            `ÚDAJE ZÁKAZNÍKA:\nJméno a příjmení: ${name}\nTelefon: ${phone}\nE-mail: ${email}\nAdresa doručení: ${fullAddress}\nPoznámky: ${notes || "Žádné"}`;

            const shortDesc = `Objednavka ${sessionId} (${name}, tel. ${phone})`;

            return {
                msg: fullMsg,
                payCode: payCode,
                total: fmtCzk(total),
                totalNum: Math.round(total),
                email: email,
                sessionId: sessionId,
                shortDesc: shortDesc
            };
        }

        document.getElementById("slm-order-buy").addEventListener("click", async () => {
            const res = buildOrderMessage();
            if (!res) return;

            if (res.payCode === "p24") {
                const buyBtn = document.getElementById("slm-order-buy");
                const originalText = buyBtn.innerText;
                buyBtn.disabled = true;
                buyBtn.innerText = "⏳ Přesměrování na Przelewy24...";

                try {
                    const response = await fetch(P24_ENDPOINT, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            amount: res.totalNum,
                            email: res.email,
                            description: res.shortDesc,
                            language: "cs",
                            currency: "CZK",
                            sessionId: res.sessionId
                        })
                    });

                    const data = await response.json();

                    if (response.ok && data.url) {
                        // Швидке надсилання деталей замовлення на пошту (Web3Forms)
                        try {
                            const mailReq = fetch(WEB3FORMS_ENDPOINT, {
                                method: "POST",
                                keepalive: true,
                                headers: {
                                    "Content-Type": "application/json",
                                    "Accept": "application/json"
                                },
                                body: JSON.stringify({
                                    access_key: WEB3FORMS_KEY,
                                    subject: `Nova objednavka CZ (${res.sessionId}) - ${res.total} Kc - Przelewy24`,
                                    from_name: "SLM24.pl (CZ)",
                                    replyto: res.email,
                                    message: res.msg
                                })
                            });
                            await Promise.race([mailReq, new Promise(r => setTimeout(r, 1500))]);
                        } catch (mailErr) {
                            console.warn("Chyba odeslání e-mailu:", mailErr);
                        }

                        clearCartAfterOrder();
                        window.location.href = data.url;
                    } else {
                        alert("Nepodařilo se spustit online platbu Przelewy24. Zkuste to prosím znovu nebo zvolte WhatsApp / dobírku.");
                        console.error("P24 error:", data);
                        buyBtn.disabled = false;
                        buyBtn.innerText = originalText;
                    }
                } catch (err) {
                    alert("Chyba připojení k platební bráně. Zkuste to prosím za chvíli.");
                    console.error("P24 fetch error:", err);
                    buyBtn.disabled = false;
                    buyBtn.innerText = originalText;
                }
            } else {
                clearCartAfterOrder();
                const subject = `Nová objednávka CZ (Dobírka) - ${res.total} Kč - SLM24.pl`;
                window.location.href = `mailto:slmmeble2022@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(res.msg)}`;
            }
        });

        document.getElementById("slm-order-whatsapp").addEventListener("click", () => {
            const res = buildOrderMessage();
            if (res) {
                clearCartAfterOrder();
                window.open(`https://wa.me/48666688298?text=${encodeURIComponent(res.msg)}`, "_blank");
            }
        });

        document.getElementById("slm-send-ask-wa").addEventListener("click", () => {
            const prod = document.getElementById("slm-ask-prod-name").innerText;
            const email = document.getElementById("slm-ask-email").value.trim();
            const phone = document.getElementById("slm-ask-phone").value.trim();
            const q = document.getElementById("slm-ask-question").value.trim();
            if (!email || !q) { alert("Zadejte prosím svůj e-mail a dotaz!"); return; }
            window.open(`https://wa.me/48666688298?text=${encodeURIComponent(`DOTAZ NA PRODUKT (CZ) - SLM24.PL\n${prod}\nE-mail zákazníka: ${email}\nTelefon: ${phone || "Neuvedeno"}\nDotaz: ${q}`)}`, "_blank");
            clearAskForm();
            document.getElementById("slm-ask-modal").style.display = "none";
        });

        document.getElementById("slm-send-ask-email").addEventListener("click", () => {
            const prod = document.getElementById("slm-ask-prod-name").innerText;
            const email = document.getElementById("slm-ask-email").value.trim();
            const phone = document.getElementById("slm-ask-phone").value.trim();
            const q = document.getElementById("slm-ask-question").value.trim();
            if (!email || !q) { alert("Zadejte prosím svůj e-mail a dotaz!"); return; }
            window.location.href = `mailto:slmmeble2022@gmail.com?subject=${encodeURIComponent("Dotaz na produkt (CZ) - SLM24.pl")}&body=${encodeURIComponent(`${prod}\nOdpověď na e-mail: ${email}\nTelefon: ${phone || "Neuvedeno"}\n\nDotaz:\n${q}`)}`;
            clearAskForm();
            document.getElementById("slm-ask-modal").style.display = "none";
        });

        saveAndRenderCart();
        enhanceProductCards();
    }

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initSLMCartCS); }
    else { initSLMCartCS(); }
})();
