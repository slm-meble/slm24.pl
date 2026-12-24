// Vollständiger Warenkorb für SLM24.pl (DE / EUR) — Przelewy24 + Web3Forms

(function() {
    const P24_ENDPOINT = "https://clinquant-kulfi-c1fe39.netlify.app/.netlify/functions/p24-create";
    const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
    const WEB3FORMS_KEY = "0098b503-5538-4638-89ab-2a56dc296669";

    function initSLMCartDE() {
        let cart = [];
        try {
            cart = JSON.parse(localStorage.getItem("slm_cart_de")) || [];
        } catch (e) {
            cart = [];
        }

        // Hinweis nach erfolgreicher Rückkehr von Przelewy24
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("payment") === "success") {
            alert("✅ Vielen Dank für Ihre Bestellung bei SLM24.pl! Die Zahlung wurde zur Bearbeitung übermittelt. Wir melden uns in Kürze bei Ihnen.");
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
        floatBtn.innerHTML = `🛒 Warenkorb <span class="slm-cart-badge" id="slm-cart-badge">0</span>`;
        floatBtn.addEventListener("click", () => {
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
                    <h2 style="margin:0; color:#8B1E41; font-size:18px; text-transform:uppercase; letter-spacing:1px;">🛒 Ihr Warenkorb</h2>
                    <div style="display:flex; align-items:center; gap:12px;">
                        <button type="button" id="slm-clear-cart" style="background:none; border:1px solid #ff4d4d; color:#ff4d4d; padding:4px 8px; border-radius:4px; font-size:12px; cursor:pointer;">Leeren</button>
                        <span id="slm-close-cart" style="cursor:pointer; font-size:26px; font-weight:bold; color:#888;">×</span>
                    </div>
                </div>
                <div id="slm-cart-items"></div>
                <div id="slm-cart-summary" style="text-align:right; font-size:18px; font-weight:bold; color:#111; margin:15px 0; display:none;">
                    Gesamtbetrag: <span id="slm-total-price" style="color:#8B1E41;">0.00</span> €
                </div>
                <div id="slm-checkout-form" style="display:none; border-top:1px solid #e5e0d8; padding-top:15px;">
                    <h3 style="margin:0 0 10px 0; font-size:14px; color:#333; text-transform:uppercase;">Lieferadresse:</h3>

                    <input type="text" id="slm-name" class="slm-input" placeholder="* Vor- und Nachname" required>

                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="tel" id="slm-phone" class="slm-input" placeholder="* Telefonnummer" style="flex:1;" required>
                        <input type="email" id="slm-email" class="slm-input" placeholder="* Ihre E-Mail" style="flex:1;" required>
                    </div>

                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="text" id="slm-street" class="slm-input" placeholder="* Straße" style="flex:2;" required>
                        <input type="text" id="slm-house" class="slm-input" placeholder="* Hausnr." style="flex:1;" required>
                    </div>
                    <div style="display:flex; gap:8px; margin-bottom:0;">
                        <input type="text" id="slm-zip" class="slm-input" placeholder="* PLZ" style="flex:1;" required>
                        <input type="text" id="slm-city" class="slm-input" placeholder="* Stadt / Ort" style="flex:2;" required>
                    </div>

                    <textarea id="slm-notes" class="slm-input" placeholder="Hinweise zur Bestellung (z.B. Etage, Sonderwünsche)" style="height:50px;"></textarea>

                    <div class="slm-payment-box">
                        <label style="font-size:13px; font-weight:800; color:#1B3022; display:block; margin-bottom:8px; text-transform:uppercase;">Zahlungsart wählen:</label>
                        <label class="slm-payment-option">
                            <input type="radio" name="slm-payment-method-de" value="p24" checked>
                            <div>
                                <span class="slm-payment-title">💳 Jetzt bezahlen (Przelewy24 / Karte / Online-Zahlung)</span>
                                <span class="slm-payment-sub">Sichere und sofortige Online-Zahlung</span>
                            </div>
                        </label>
                        <label class="slm-payment-option">
                            <input type="radio" name="slm-payment-method-de" value="cod">
                            <div>
                                <span class="slm-payment-title">🚚 Barzahlung bei Lieferung</span>
                                <span class="slm-payment-sub">Bequem in bar direkt beim Fahrer bezahlen</span>
                            </div>
                        </label>
                    </div>

                    <label class="slm-consent-box">
                        <input type="checkbox" id="slm-terms-check-de">
                        <span>* Ich akzeptiere die <a href="regulamin.html" target="_blank">AGB</a> & <a href="polityka-prywatnosci.html" target="_blank">Datenschutzerklärung (DSGVO)</a> und nehme zur Kenntnis, dass individuell nach Kundenwunsch gefertigte Polstermöbel vom Widerrufsrecht ausgeschlossen sind.</span>
                    </label>

                    <div style="display:flex; gap:8px; margin-top:10px; flex-wrap:wrap;">
                        <button type="button" id="slm-order-buy" style="flex:2; min-width:220px; background:#1B3022; color:#E8CC7D; border:2px solid #D4AF37; padding:15px; border-radius:4px; font-weight:800; cursor:pointer; font-size:12px; text-transform:uppercase; letter-spacing:0.8px;">✅ ZAHLUNGSPFLICHTIG BESTELLEN</button>
                        <button type="button" id="slm-order-whatsapp" style="flex:1; min-width:150px; background:#25D366; color:#fff; border:none; padding:15px; border-radius:4px; font-weight:700; cursor:pointer; font-size:12px; text-transform:uppercase; letter-spacing:0.5px;">📲 Per WhatsApp</button>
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
                    <h3 style="margin:0; color:#8B1E41; font-size:16px; text-transform:uppercase;">Frage zum Produkt</h3>
                    <span id="slm-close-ask" style="cursor:pointer; font-size:24px; font-weight:bold; color:#888;">×</span>
                </div>
                <p id="slm-ask-prod-name" style="font-weight:bold; color:#333; margin:0 0 12px 0; font-size:13px;"></p>
                <input type="email" id="slm-ask-email" class="slm-input" placeholder="* Ihre E-Mail-Adresse">
                <input type="tel" id="slm-ask-phone" class="slm-input" placeholder="Telefonnummer (optional)">
                <textarea id="slm-ask-question" class="slm-input" placeholder="* Ihre Frage..." style="height:80px;"></textarea>
                <div style="display:flex; gap:8px;">
                    <button type="button" id="slm-send-ask-email" style="flex:1; background:#8B1E41; color:#fff; border:none; padding:12px; border-radius:4px; font-weight:bold; cursor:pointer; text-transform:uppercase;">E-Mail</button>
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
            localStorage.removeItem("slm_cart_de");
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
            if (/ecksofa|narożnik|naroznik|anton|pozzo|poso|bett|łóżk|lozk/i.test(text)) {
                return "none";
            }
            if (/chesterfield|chester/i.test(text)) {
                return "chester";
            }
            return "full";
        }

        function enhanceProductCards() {
            const cards = document.querySelectorAll("#product-list .product-card");
            cards.forEach((card, index) => {
                if (card.dataset.slmEnhanced === "true") return;
                card.dataset.slmEnhanced = "true";

                const titleEl = card.querySelector(".card-title");
                const priceEl = card.querySelector(".card-price");
                const oldBtn = card.querySelector(".card-order-btn");

                const title = titleEl ? titleEl.innerText.trim() : ("#" + String(index + 1).padStart(3, "0") + " Möbel SLM24");
                const sku = extractSku(title, index);

                let basePrice = extractPriceNumber(card.dataset.price) || (priceEl ? extractPriceNumber(priceEl.innerText) : 250);
                if (oldBtn) oldBtn.style.display = "none";

                const actionsDiv = document.createElement("div");
                actionsDiv.className = "slm-prod-actions";
                actionsDiv.innerHTML = `
                    <div class="slm-qty-box">
                        <span style="font-weight:bold;">Menge (Stk.):</span>
                        <div class="slm-qty-controls">
                            <button type="button" class="slm-qty-btn slm-minus">-</button>
                            <input type="text" class="slm-qty-input" value="1" readonly>
                            <button type="button" class="slm-qty-btn slm-plus">+</button>
                        </div>
                    </div>
                    <button type="button" class="slm-add-btn">🛒 In den Warenkorb (<span class="slm-live-price">${basePrice.toFixed(2)}</span> €)</button>
                    <button type="button" class="slm-ask-btn">✉️ Frage zum Produkt</button>
                `;

                actionsDiv.addEventListener("click", e => e.stopPropagation());
                (card.querySelector(".card-body") || card).appendChild(actionsDiv);

                const qtyInput = actionsDiv.querySelector(".slm-qty-input");
                const livePriceEl = actionsDiv.querySelector(".slm-live-price");

                function updateCardPrice() {
                    const qty = parseInt(qtyInput.value) || 1;
                    livePriceEl.innerText = (basePrice * qty).toFixed(2);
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

                    const currentTitle = (card.querySelector(".card-title")?.innerText || title).trim();
                    const deliveryPrice = extractPriceNumber(card.dataset.delivery) || 60;
                    const cat = card.dataset.category || "";
                    const bMode = getButtonsMode(currentTitle, cat);
                    let defaultButtons = "Muster A";
                    if (bMode === "none") defaultButtons = "Nicht zutreffend";
                    if (bMode === "chester") defaultButtons = "Stoffknöpfe (inklusive)";

                    cart.push({
                        name: currentTitle,
                        cardId: sku,
                        buttonsMode: bMode,
                        basePrice: basePrice,
                        baseDeliveryPrice: deliveryPrice,
                        currentDeliveryVal: deliveryPrice,
                        qty: parseInt(qtyInput.value) || 1,
                        leg: "1",
                        buttons: defaultButtons,
                        fabric: "Wie auf dem Foto"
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
            cart = cart.filter(item => item && item.name && !isNaN(parseFloat(item.basePrice)));

            let totalSum = 0, totalQty = 0;

            cart.forEach((item, idx) => {
                const base = parseFloat(item.basePrice) || 0;
                const crExtra = (item.buttons && item.buttons.includes("+15")) ? 15 : 0;
                const delivery = (item.currentDeliveryVal !== undefined && item.currentDeliveryVal !== null)
                    ? parseFloat(item.currentDeliveryVal)
                    : (parseFloat(item.baseDeliveryPrice) || 60);

                item.unitPrice = base + crExtra + delivery;
                item.qty = parseInt(item.qty) || 1;
                item.totalPrice = item.unitPrice * item.qty;
                if (!item.cardId) item.cardId = extractSku(item.name, idx);

                totalSum += item.totalPrice;
                totalQty += item.qty;
            });

            localStorage.setItem("slm_cart_de", JSON.stringify(cart));
            const badge = document.getElementById("slm-cart-badge");
            if (badge) badge.innerText = totalQty;

            const container = document.getElementById("slm-cart-items");
            const form = document.getElementById("slm-checkout-form");
            const summary = document.getElementById("slm-cart-summary");

            if (cart.length === 0) {
                container.innerHTML = "<p style='color:#777; text-align:center; padding:18px 0;'>Ihr Warenkorb ist leer.</p>";
                form.style.display = "none"; summary.style.display = "none"; return;
            }

            form.style.display = "block"; summary.style.display = "block";
            document.getElementById("slm-total-price").innerText = totalSum.toFixed(2);

            container.innerHTML = cart.map((item, i) => {
                const displayTitle = item.name.includes(item.cardId) ? item.name : `<span style="color:#8B1E41;">[${item.cardId}]</span> ${item.name}`;
                const bMode = item.buttonsMode || getButtonsMode(item.name, "");

                let buttonsHtml = "";
                if (bMode === "full") {
                    const opts = ['Muster A','Muster B','Muster C','Muster D','Muster E','Muster F','Kristallknöpfe (+15 €)'];
                    buttonsHtml = `
                        <div>
                            <b>🔘 Steppung / Knöpfe:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'buttons', this.value)">
                                ${opts.map(b => `<option value="${b}" ${item.buttons === b ? 'selected' : ''}>${b}</option>`).join('')}
                            </select>
                        </div>`;
                } else if (bMode === "chester") {
                    const opts = ['Stoffknöpfe (inklusive)', 'Kristallknöpfe (+15 €)'];
                    buttonsHtml = `
                        <div>
                            <b>🔘 Knöpfe:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'buttons', this.value)">
                                ${opts.map(b => `<option value="${b}" ${item.buttons === b ? 'selected' : ''}>${b}</option>`).join('')}
                            </select>
                        </div>`;
                } else {
                    buttonsHtml = `
                        <div>
                            <b>🔘 Steppung / Knöpfe:</b><br>
                            <span style="font-size:11px; color:#888; font-style:italic; display:block; padding-top:6px;">Nicht zutreffend</span>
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
                            <b>🪑 Sitzfederung:</b><br>
                            <span style="font-size:11px; color:#10b981; padding:5px 6px; display:block; border:1px solid #a7f3d0; border-radius:4px; margin-top:3px; background:#ecfdf5; font-weight:bold;">Wellenfederung (inklusive)</span>
                        </div>
                        <div>
                            <b>🦵 Beinfarbe / Modell (1-6):</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'leg', this.value)">
                                ${[1,2,3,4,5,6].map(n => `<option value="${n}" ${item.leg == n ? 'selected' : ''}>Fuß Nr. ${n}</option>`).join('')}
                            </select>
                        </div>
                        ${buttonsHtml}
                        <div>
                            <b>🎨 Stoff / Farbe:</b><br>
                            <input type="text" value="${item.fabric || 'Wie auf dem Foto'}" onchange="window.slmUpdateCartItem(${i}, 'fabric', this.value)">
                        </div>
                        <div style="grid-column: span 2;">
                            <b>🚚 Lieferung nach Deutschland:</b><br>
                            <select onchange="window.slmUpdateCartItem(${i}, 'delivery', this.value)" style="border-color:#8B1E41; font-weight:bold; color:#8B1E41; background:#fdf5f7;">
                                <option value="${item.baseDeliveryPrice}" ${item.currentDeliveryVal > 0 ? 'selected' : ''}>Spedition nach DE (+${parseFloat(item.baseDeliveryPrice).toFixed(2)} €)</option>
                                <option value="0" ${item.currentDeliveryVal === 0 ? 'selected' : ''}>Selbstabholung in Baranów (0 €)</option>
                            </select>
                        </div>
                    </div>
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-top:10px; font-size:12px;">
                        <div>
                            Menge:
                            <button type="button" onclick="window.slmChangeQty(${i}, -1)" style="padding:2px 8px; cursor:pointer; background:#e5e0d8; border:none; border-radius:3px;">-</button>
                            <b style="margin:0 6px;">${item.qty} Stk.</b>
                            <button type="button" onclick="window.slmChangeQty(${i}, 1)" style="padding:2px 8px; cursor:pointer; background:#e5e0d8; border:none; border-radius:3px;">+</button>
                        </div>
                        <div>
                            <span style="color:#666; font-size:11px; margin-right:6px;">(${item.basePrice.toFixed(0)} € + ${item.currentDeliveryVal > 0 ? item.currentDeliveryVal.toFixed(0) + ' € Versand' : '0 €'})</span>
                            <b style="color:#8B1E41; font-size:15px;">${item.totalPrice.toFixed(2)} €</b>
                        </div>
                    </div>
                </div>`;
            }).join("");
        }

        window.slmUpdateCartItem = function(index, field, value) {
            if (!cart[index]) return;
            if (field === "delivery") {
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
            if (confirm("Möchten Sie den Warenkorb wirklich leeren?")) {
                cart = []; localStorage.removeItem("slm_cart_de"); saveAndRenderCart();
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
            const termsOk = document.getElementById("slm-terms-check-de").checked;

            const payRadio = document.querySelector('input[name="slm-payment-method-de"]:checked');
            const payCode = payRadio ? payRadio.value : "p24";
            const paymentLabel = payCode === "p24"
                ? "Jetzt bezahlen (Przelewy24 / Karte / Online-Zahlung)"
                : "Barzahlung bei Lieferung (beim Fahrer)";

            if (!name || !phone || !email || !street || !house || !zip || !city) {
                alert("Bitte füllen Sie alle Pflichtfelder aus (Name, Telefon, E-Mail und vollständige Lieferadresse)!");
                return null;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                alert("Bitte geben Sie eine gültige E-Mail-Adresse ein (z. B. name@gmail.com)!");
                return null;
            }
            if (!termsOk) {
                alert("Bitte akzeptieren Sie die AGB und Datenschutzerklärung vor dem Absenden der Bestellung.");
                return null;
            }

            const fullAddress = `${street} ${house}, ${zip} ${city}, Deutschland`;
            const sessionId = `SLM-DE-${Date.now()}`;
            let total = 0;
            let itemsText = cart.map((item, idx) => {
                total += item.totalPrice;
                const deliveryText = item.currentDeliveryVal > 0 ? `Spedition DE (+${item.currentDeliveryVal.toFixed(2)} €)` : `Selbstabholung (0 €)`;

                return `${idx + 1}. [${item.cardId}] *${item.name}*\n` +
                       `   - Menge: ${item.qty} Stk. x ${item.unitPrice.toFixed(2)} € = ${item.totalPrice.toFixed(2)} €\n` +
                       `   - 🪑 Sitzfederung: Wellenfederung (im Standard)\n` +
                       `   - 🦵 Fuß Nr.: ${item.leg}\n` +
                       `   - 🔘 Steppung / Knöpfe: ${item.buttonsMode === "none" ? "Nicht zutreffend" : item.buttons}\n` +
                       `   - 🎨 Stoff / Farbe: ${item.fabric || "Wie auf dem Foto"}\n` +
                       `   - 🚚 Lieferung: ${deliveryText}`;
            }).join("\n\n");

            const fullMsg = `NEUE BESTELLUNG (${sessionId}) [DE] - SLM24.PL\n========================\n` +
                            `BESTELLTE PRODUKTE:\n${itemsText}\n\n` +
                            `GESAMTBETRAG: ${total.toFixed(2)} €\n` +
                            `ZAHLUNGSART: ${paymentLabel}\n========================\n` +
                            `KUNDENDATEN:\nName: ${name}\nTelefon: ${phone}\nE-Mail: ${email}\nLieferadresse: ${fullAddress}\nHinweise: ${notes || "Keine"}`;

            const shortDesc = `Bestellung ${sessionId} (${name}, Tel. ${phone})`;

            return {
                msg: fullMsg,
                payCode: payCode,
                total: total.toFixed(2),
                totalNum: total,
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
                buyBtn.innerText = "⏳ Weiterleitung zu Przelewy24...";

                try {
                    const response = await fetch(P24_ENDPOINT, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            amount: res.totalNum,
                            email: res.email,
                            description: res.shortDesc,
                            language: "de",
                            currency: "EUR",
                            sessionId: res.sessionId
                        })
                    });

                    const data = await response.json();

                    if (response.ok && data.url) {
                        // Schneller E-Mail-Versand der Bestelldetails über Web3Forms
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
                                    subject: `Neue Bestellung DE (${res.sessionId}) - ${res.total} EUR - Przelewy24`,
                                    from_name: "SLM24.pl (DE)",
                                    replyto: res.email,
                                    message: res.msg
                                })
                            });
                            await Promise.race([mailReq, new Promise(r => setTimeout(r, 1500))]);
                        } catch (mailErr) {
                            console.warn("E-Mail-Versandfehler:", mailErr);
                        }

                        clearCartAfterOrder();
                        window.location.href = data.url;
                    } else {
                        alert("Die Online-Zahlung über Przelewy24 konnte nicht gestartet werden. Bitte versuchen Sie es erneut oder wählen Sie WhatsApp / Barzahlung.");
                        console.error("P24 error:", data);
                        buyBtn.disabled = false;
                        buyBtn.innerText = originalText;
                    }
                } catch (err) {
                    alert("Verbindungsfehler zum Zahlungssystem. Bitte versuchen Sie es gleich noch einmal.");
                    console.error("P24 fetch error:", err);
                    buyBtn.disabled = false;
                    buyBtn.innerText = originalText;
                }
            } else {
                clearCartAfterOrder();
                const subject = `Neue Bestellung (Barzahlung bei Lieferung) - ${res.total} EUR - SLM24.pl`;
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
            if (!email || !q) { alert("Bitte geben Sie Ihre E-Mail-Adresse und Ihre Frage ein!"); return; }
            window.open(`https://wa.me/48666688298?text=${encodeURIComponent(`PRODUKTANFRAGE (DE) - SLM24.PL\n${prod}\nKunden-E-Mail: ${email}\nTelefon: ${phone || "Keine"}\nFrage: ${q}`)}`, "_blank");
            clearAskForm();
            document.getElementById("slm-ask-modal").style.display = "none";
        });

        document.getElementById("slm-send-ask-email").addEventListener("click", () => {
            const prod = document.getElementById("slm-ask-prod-name").innerText;
            const email = document.getElementById("slm-ask-email").value.trim();
            const phone = document.getElementById("slm-ask-phone").value.trim();
            const q = document.getElementById("slm-ask-question").value.trim();
            if (!email || !q) { alert("Bitte geben Sie Ihre E-Mail-Adresse und Ihre Frage ein!"); return; }
            window.location.href = `mailto:slmmeble2022@gmail.com?subject=${encodeURIComponent("Produktanfrage (DE) - SLM24.pl")}&body=${encodeURIComponent(`${prod}\nAntwort an Kunden-E-Mail: ${email}\nTelefon: ${phone || "Keine"}\n\nFrage:\n${q}`)}`;
            clearAskForm();
            document.getElementById("slm-ask-modal").style.display = "none";
        });

        saveAndRenderCart();
        enhanceProductCards();
    }

    if (document.readyState === "loading") { document.addEventListener("DOMContentLoaded", initSLMCartDE); }
    else { initSLMCartDE(); }
})();
