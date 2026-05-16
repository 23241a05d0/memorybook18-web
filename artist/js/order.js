

document.addEventListener('DOMContentLoaded', () => {

const EMAILJS_SERVICE_ID  = 'service_xlj6mto';
const EMAILJS_TEMPLATE_ID = 'template_zlxej9j';
const EMAILJS_PUBLIC_KEY  = 'Rhp36Mp55gMCiq9u9';

  // ── Pricing Config ──
  const PRICING = {
    sketching: {
      A4:     { label: 'A4 (21×30 cm)', base: 1000 },
      A3:     { label: 'A3 (30×42 cm)', base: 1400 },
      A2:     { label: 'A2 (42×60 cm)', base: 1900 },
      Custom: { label: 'Custom Size',    base: null  }
    },
    painting: {
      A4:     { label: 'A4 (21×30 cm)', base: null },
      A3:     { label: 'A3 (30×42 cm)', base: null },
      A2:     { label: 'A2 (42×60 cm)', base: null },
      Custom: { label: 'Custom Size',    base: null  }
    }
  };

  const PERSON_ADDON = 500; 

  const DELIVERY = {
    pickup:      { label: 'Self Pickup (Hyderabad)',                  price: 0   },
    hyderabad:   { label: 'Hyderabad Local Courier',                  price: 80  },
    telangana:   { label: 'Telangana / AP',                           price: 120 },
    metro:       { label: 'Metro Cities (Mumbai, Delhi, Bangalore…)',  price: 160 },
    india:       { label: 'Rest of India',                            price: 200 },
    northeast:   { label: 'Northeast / J&K / Remote Areas',           price: 250 }
  };

  let state = {
    step: 0,
    artType: 'sketching',
    size: 'A4',
    persons: 1,
    delivery: 'pickup',
    name: '', whatsapp: '', email: '', instructions: '',
    referenceFile: null,
    receiptFile: null,
  };

  
  function computePrice() {
    const p = PRICING[state.artType][state.size];
    const base = p ? p.base : null;
    const deliveryPrice = DELIVERY[state.delivery]?.price ?? 0;

    if (base === null) return { artworkBase: null, personAddon: null, deliveryPrice, total: null };

    const personAddon = state.artType === 'sketching' ? (state.persons - 1) * PERSON_ADDON : 0;
    const artwork = base + personAddon;
    const total   = artwork + deliveryPrice;
    return { artworkBase: base, personAddon, deliveryPrice, total };
  }

  function fmt(n) { return n === null ? '—' : `₹${n.toLocaleString('en-IN')}`; }

  // ── Render Steps ──
  const steps = ['configure', 'details', 'upload', 'payment', 'confirm'];
  const stepTitles = ['Configure Order', 'Your Details', 'Upload Reference', 'Payment', 'Order Placed!'];

  function renderProgress() {
    const bar = document.getElementById('progress-bar');
    if (!bar) return;
    bar.innerHTML = steps.map((s, i) => `
      <div class="step-dot ${i < state.step ? 'done' : i === state.step ? 'active' : ''}">
        <div class="dot-circle">${i < state.step ? '✓' : i + 1}</div>
        <span>${stepTitles[i]}</span>
      </div>
    `).join('<div class="step-line"></div>');
  }

  function renderStep() {
    renderProgress();
    const container = document.getElementById('order-step');
    if (!container) return;

    const price = computePrice();

    if (state.step === 0) renderConfigure(container, price);
    else if (state.step === 1) renderDetails(container, price);
    else if (state.step === 2) renderUpload(container, price);
    else if (state.step === 3) renderPayment(container, price);
    else if (state.step === 4) renderConfirm(container, price);
  }


  function renderConfigure(el, price) {
    el.innerHTML = `
      <div class="configure-grid">
        <div class="config-left">
          <!-- Art Type -->
          <div class="config-group">
            <label class="config-label">Art Type</label>
            <div class="type-tabs">
              <button class="type-tab ${state.artType==='sketching'?'active':''}" data-type="sketching">
                ✏️ Sketching
              </button>
              <button class="type-tab ${state.artType==='painting'?'active':''}" data-type="painting">
                🎨 Painting
              </button>
            </div>
          </div>

          <!-- Reference Preview -->
          <div class="config-group">
            <label class="config-label">Reference Style</label>
            <div class="ref-gallery">
              <img src="images/gallery/${state.artType}-1.jpg" onerror="this.src='images/sketch-2.jpeg'" alt="Sample" class="ref-img" />
              <img src="images/gallery/${state.artType}-2.jpg" onerror="this.src='images/sketch-5.jpeg'" alt="Sample" class="ref-img" />
              <img src="images/gallery/${state.artType}-3.jpg" onerror="this.src='images/sketch-4.jpeg'" alt="Sample" class="ref-img" />
            </div>
            <p class="config-hint">Browse the <a href="gallery.html" class="link">Gallery</a> to see more styles</p>
          </div>

          <!-- Size -->
          <div class="config-group">
            <label class="config-label">Canvas Size</label>
            <div class="size-grid">
              ${Object.entries(PRICING[state.artType]).map(([key, val]) => `
                <button class="size-btn ${state.size===key?'active':''}" data-size="${key}">
                  <strong>${key}</strong>
                  <span>${val.label}</span>
                  <em>${val.base ? fmt(val.base) : 'Contact us'}</em>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Persons (sketching only) -->
          ${state.artType === 'sketching' ? `
          <div class="config-group">
            <label class="config-label">Number of Persons <span class="hint-badge">+${fmt(PERSON_ADDON)}/extra person</span></label>
            <div class="persons-counter">
              <button class="counter-btn" id="btn-minus">−</button>
              <span id="persons-display">${state.persons}</span>
              <button class="counter-btn" id="btn-plus">+</button>
            </div>
          </div>` : ''}

          <!-- Delivery -->
          <div class="config-group">
            <label class="config-label">Delivery / Courier</label>
            <select class="select-field" id="delivery-select">
              ${Object.entries(DELIVERY).map(([key, val]) => `
                <option value="${key}" ${state.delivery===key?'selected':''}>
                  ${val.label} — ${val.price===0?'Free':fmt(val.price)}
                </option>
              `).join('')}
            </select>
            ${state.delivery !== 'pickup' ? `<p class="config-hint">📦 You collect from your nearest courier branch. We'll send the tracking ID to your WhatsApp.</p>` : ''}
          </div>
        </div>

        <!-- Price Summary -->
        <div class="price-summary">
          <div class="price-summary-inner">
            <h3 class="summary-title">Order Summary</h3>
            <div class="price-rows">
              <div class="price-row">
                <span>Artwork (${state.size}, 1 person base)</span>
                <span>${price.artworkBase ? fmt(price.artworkBase) : '—'}</span>
              </div>
              ${state.artType==='sketching' && state.persons > 1 ? `
              <div class="price-row">
                <span>Extra ${state.persons-1} person(s)</span>
                <span>${fmt(price.personAddon)}</span>
              </div>` : ''}
              <div class="price-row">
                <span>Courier / Delivery</span>
                <span>${price.deliveryPrice===0?'Free':fmt(price.deliveryPrice)}</span>
              </div>
              <div class="price-divider"></div>
              <div class="price-row total">
                <span>Total</span>
                <span>${price.total ? fmt(price.total) : 'Contact us'}</span>
              </div>
              ${price.total ? `
              <div class="price-row advance">
                <span>Advance (50%) to pay now</span>
                <span>${fmt(Math.ceil(price.total/2))}</span>
              </div>` : ''}
            </div>
            ${state.artType==='painting' || state.size==='Custom' ? `
            <p class="contact-note">⚠️ Exact pricing will be confirmed after discussing your requirements. Contact via WhatsApp first.</p>
            <a href="about.html" class="btn btn-outline" style="width:100%;justify-content:center;margin-top:12px;">Contact Artist</a>
            ` : `
            <button class="btn btn-primary" id="btn-next" style="width:100%;justify-content:center;margin-top:16px;">
              Continue →
            </button>`}
          </div>
        </div>
      </div>
    `;
    bindConfigureEvents(price);
  }

  function bindConfigureEvents(price) {
    document.querySelectorAll('.type-tab').forEach(btn => {
      btn.addEventListener('click', () => { state.artType = btn.dataset.type; state.size = 'A4'; state.persons = 1; renderStep(); });
    });
    document.querySelectorAll('.size-btn').forEach(btn => {
      btn.addEventListener('click', () => { state.size = btn.dataset.size; renderStep(); });
    });

    const minus = document.getElementById('btn-minus');
    const plus  = document.getElementById('btn-plus');
    if (minus) minus.addEventListener('click', () => { if (state.persons > 1) { state.persons--; renderStep(); } });
    if (plus)  plus.addEventListener('click',  () => { state.persons++; renderStep(); });

    const deliverySel = document.getElementById('delivery-select');
    if (deliverySel) deliverySel.addEventListener('change', () => { state.delivery = deliverySel.value; renderStep(); });

    const nextBtn = document.getElementById('btn-next');
    if (nextBtn) nextBtn.addEventListener('click', () => { state.step = 1; renderStep(); window.scrollTo(0,0); });
  }


  function renderDetails(el, price) {
    el.innerHTML = `
      <div class="form-layout">
        <div class="form-main">
          <div class="form-group">
            <label class="form-label">Full Name *</label>
            <input type="text" class="input-field" id="inp-name" placeholder="Your name" value="${state.name}" />
          </div>
          <div class="form-group">
            <label class="form-label">WhatsApp Number *</label>
            <input type="tel" class="input-field" id="inp-wa" placeholder="+91 98765 43210" value="${state.whatsapp}" />
          </div>
          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input type="email" class="input-field" id="inp-email" placeholder="you@email.com" value="${state.email}" />
          </div>
          ${state.delivery !== 'pickup' ? `
          <div class="form-group">
            <label class="form-label">Courier Branch City *</label>
            <input type="text" class="input-field" id="inp-city" placeholder="e.g., Chennai, Banjara Hills..." value="${state.courierCity||''}" />
          </div>` : ''}
          <div class="form-group">
            <label class="form-label">Special Instructions</label>
            <textarea class="input-field textarea" id="inp-notes" placeholder="Describe your vision — style, mood, poses, background preferences, any special details...">${state.instructions}</textarea>
          </div>
          <div class="form-row-btns">
            <button class="btn btn-ghost" id="btn-back">← Back</button>
            <button class="btn btn-primary" id="btn-next">Upload Image →</button>
          </div>
        </div>
        <div class="form-sidebar">
          ${summaryCard(price)}
        </div>
      </div>
    `;
    document.getElementById('btn-back').onclick = () => { state.step = 0; renderStep(); window.scrollTo(0,0); };
    document.getElementById('btn-next').onclick = () => {
      const name = document.getElementById('inp-name').value.trim();
      const wa   = document.getElementById('inp-wa').value.trim();
      if (!name || !wa) { alert('Please fill Name and WhatsApp number.'); return; }
      state.name = name;
      state.whatsapp = wa;
      state.email = document.getElementById('inp-email')?.value || '';
      state.instructions = document.getElementById('inp-notes')?.value || '';
      if (state.delivery !== 'pickup') {
        state.courierCity = document.getElementById('inp-city')?.value || '';
      }
      state.step = 2; renderStep(); window.scrollTo(0,0);
    };
  }

  
  function renderUpload(el, price) {
    el.innerHTML = `
      <div class="form-layout">
        <div class="form-main">
          <p style="color:var(--muted);margin-bottom:24px;">Upload a clear, well-lit photo of the person(s) to be drawn. The better the photo, the better the artwork!</p>
          <div class="drop-zone" id="drop-zone">
            <div class="drop-icon">🖼️</div>
            <p class="drop-title">Drag & drop your reference photo</p>
            <p class="drop-sub">or click to browse</p>
            <input type="file" id="file-input" accept="image/*" style="display:none" />
          </div>
          <div id="preview-wrap" style="display:none;margin-top:20px;">
            <img id="preview-img" src="" alt="Preview" style="max-height:300px;border-radius:8px;border:1px solid var(--border);" />
            <button class="btn btn-ghost" id="btn-change-img" style="margin-top:12px;">Change Image</button>
          </div>
          <div class="form-row-btns" style="margin-top:24px;">
            <button class="btn btn-ghost" id="btn-back">← Back</button>
            <button class="btn btn-primary" id="btn-next">Proceed to Payment →</button>
          </div>
        </div>
        <div class="form-sidebar">${summaryCard(price)}</div>
      </div>
    `;
    const dropZone  = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    const preview   = document.getElementById('preview-wrap');
    const previewImg = document.getElementById('preview-img');

    function handleFile(file) {
      if (!file || !file.type.startsWith('image/')) { alert('Please upload an image file.'); return; }
      state.referenceFile = file;
      const url = URL.createObjectURL(file);
      previewImg.src = url;
      preview.style.display = 'block';
      dropZone.style.display = 'none';
    }

    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', e => { e.preventDefault(); dropZone.classList.add('drag-over'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', e => { e.preventDefault(); dropZone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });
    fileInput.addEventListener('change', () => handleFile(fileInput.files[0]));

    document.getElementById('btn-change-img').onclick = () => {
      state.referenceFile = null;
      preview.style.display = 'none';
      dropZone.style.display = 'flex';
    };
    document.getElementById('btn-back').onclick = () => { state.step = 1; renderStep(); window.scrollTo(0,0); };
    document.getElementById('btn-next').onclick = () => {
      if (!state.referenceFile) { alert('Please upload your reference image.'); return; }
      state.step = 3; renderStep(); window.scrollTo(0,0);
    };
  }


  function renderPayment(el, price) {
    const advance = price.total ? Math.ceil(price.total / 2) : null;
    el.innerHTML = `
      <div class="form-layout">
        <div class="form-main">
          <div class="payment-box">
            <h3>Pay 50% Advance</h3>
            ${advance ? `<div class="advance-amount">${fmt(advance)}</div>` : '<div class="advance-amount">Contact for price</div>'}
            <p class="payment-note">Pay the advance via UPI to confirm your order. The remaining 50% is due before dispatch.</p>

            <div class="qr-wrapper">
              <!-- Drop your UPI QR image at images/ui/upi-qr.png -->
              <img src="images/ui/upi-qr.png" onerror="this.outerHTML='<div class=qr-placeholder>📱<br>UPI QR<br>Coming Soon</div>'" alt="UPI QR Code" class="qr-img" />
            </div>

            <div class="upi-id-box">
              <span>UPI ID:</span>
              <strong id="upi-id-text">yourname@upi</strong>
              <!-- Replace yourname@upi with the actual UPI ID in about.html and here -->
              <button class="copy-btn" id="copy-upi">Copy</button>
            </div>
          </div>

          <div class="form-group" style="margin-top:28px;">
            <label class="form-label">Upload Payment Receipt *</label>
            <p style="color:var(--muted);font-size:0.85rem;margin-bottom:12px;">Take a screenshot of your UPI transaction and upload it here.</p>
            <div class="drop-zone" id="receipt-zone" style="min-height:120px;">
              <div class="drop-icon">🧾</div>
              <p class="drop-title">Upload receipt screenshot</p>
              <input type="file" id="receipt-input" accept="image/*" style="display:none" />
            </div>
            <div id="receipt-preview" style="display:none;margin-top:12px;">
              <img id="receipt-img" src="" alt="Receipt" style="max-height:200px;border-radius:8px;border:1px solid var(--border);" />
              <p style="color:green;margin-top:8px;font-weight:600;">✓ Receipt uploaded</p>
            </div>
          </div>

          <div class="form-row-btns" style="margin-top:24px;">
            <button class="btn btn-ghost" id="btn-back">← Back</button>
            <button class="btn btn-primary" id="btn-next">Confirm Order →</button>
          </div>
        </div>
        <div class="form-sidebar">${summaryCard(price)}</div>
      </div>
    `;

    document.getElementById('copy-upi').onclick = () => {
      navigator.clipboard.writeText(document.getElementById('upi-id-text').textContent);
      document.getElementById('copy-upi').textContent = 'Copied!';
      setTimeout(() => { document.getElementById('copy-upi').textContent = 'Copy'; }, 2000);
    };

    const rZone  = document.getElementById('receipt-zone');
    const rInput = document.getElementById('receipt-input');
    const rPrev  = document.getElementById('receipt-preview');
    const rImg   = document.getElementById('receipt-img');

    rZone.addEventListener('click', () => rInput.click());
    rInput.addEventListener('change', () => {
      const file = rInput.files[0];
      if (!file) return;
      state.receiptFile = file;
      rImg.src = URL.createObjectURL(file);
      rPrev.style.display = 'block';
      rZone.style.display = 'none';
    });

    document.getElementById('btn-back').onclick = () => { state.step = 2; renderStep(); window.scrollTo(0,0); };
    document.getElementById('btn-next').onclick = () => {
      if (!state.receiptFile) { alert('Please upload your payment receipt.'); return; }
      state.step = 4; renderStep(); window.scrollTo(0,0);
    };
  }


  function fileToBase64(file) {
    return new Promise((resolve) => {
      if (!file) { resolve(null); return; }
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result); // full data URL e.g. data:image/png;base64,...
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  async function sendOrderEmail(price) {
    if (typeof emailjs === 'undefined') {
      console.warn('EmailJS not loaded.');
      return;
    }

    const advance = price.total ? Math.ceil(price.total / 2) : null;
    const balance = price.total && advance ? price.total - advance : null;

   
    const receiptBase64 = await fileToBase64(state.receiptFile);
    const receiptHTML = receiptBase64
      ? `<img src="${receiptBase64}" style="max-width:500px;width:100%;border-radius:8px;border:1px solid #eee;margin-top:8px;" alt="Payment Receipt" />`
      : '<p style="color:#888;">No receipt uploaded.</p>';

    const referenceBase64 = await fileToBase64(state.referenceFile);
    const referenceHTML = referenceBase64
      ? `<img src="${referenceBase64}" style="max-width:500px;width:100%;border-radius:8px;border:1px solid #eee;margin-top:8px;" alt="Reference Photo" />`
      : '<p style="color:#888;">No reference image uploaded.</p>';

    const templateParams = {
      customer_name:     state.name,
      customer_email:    state.email,
      customer_whatsapp: state.whatsapp,
      art_type:          state.artType.charAt(0).toUpperCase() + state.artType.slice(1),
      size:              state.size,
      persons:           state.artType === 'sketching' ? state.persons : '—',
      delivery:          DELIVERY[state.delivery].label,
      artwork_price:     price.artworkBase !== null ? fmt(price.artworkBase + (price.personAddon || 0)) : 'To be confirmed',
      delivery_price:    fmt(price.deliveryPrice),
      total:             price.total ? fmt(price.total) : 'To be confirmed',
      advance:           advance ? fmt(advance) : '—',
      balance:           balance ? fmt(balance) : '—',
      instructions:      state.instructions || 'None',
      order_date:        new Date().toLocaleString('en-IN', { dateStyle: 'full', timeStyle: 'short' }),
      receipt_image:     receiptHTML,
      reference_image:   referenceHTML,
    };

    emailjs.init(EMAILJS_PUBLIC_KEY);
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams)
      .then(() => console.log('✓ Order email sent to artist'))
      .catch(err => console.error('EmailJS error:', err));
  }


  function renderConfirm(el, price) {
    // Send email as soon as order is confirmed
    sendOrderEmail(price);

    el.innerHTML = `
      <div class="confirm-box">
        <div class="confirm-icon">🎉</div>
        <h2>Order Placed!</h2>
        <p class="confirm-sub">Thank you, <strong>${state.name}</strong>! Your order has been received. We'll confirm it on WhatsApp (<strong>${state.whatsapp}</strong>) within a few hours.</p>

        <div class="confirm-summary">
          <div class="c-row"><span>Art Type</span><strong>${state.artType.charAt(0).toUpperCase()+state.artType.slice(1)}</strong></div>
          <div class="c-row"><span>Size</span><strong>${state.size}</strong></div>
          ${state.artType==='sketching'?`<div class="c-row"><span>Persons</span><strong>${state.persons}</strong></div>`:''}
          <div class="c-row"><span>Delivery</span><strong>${DELIVERY[state.delivery].label}</strong></div>
          <div class="c-row"><span>Total</span><strong>${price.total ? fmt(price.total) : 'To be confirmed'}</strong></div>
          <div class="c-row"><span>Advance Paid</span><strong>${price.total ? fmt(Math.ceil(price.total/2)) : '—'}</strong></div>
          <div class="c-row"><span>Remaining</span><strong>${price.total ? fmt(price.total - Math.ceil(price.total/2)) : '—'}</strong></div>
        </div>

        <p style="color:var(--muted);font-size:0.85rem;margin-top:16px;">Estimated turnaround: 5–10 business days for sketches, 10–15 for paintings. We'll keep you updated!</p>

        <div style="margin-top:32px;display:flex;gap:12px;flex-wrap:wrap;justify-content:center;">
          <a href="index.html" class="btn btn-outline">Back to Home</a>
          <a href="gallery.html" class="btn btn-ghost">Browse Gallery</a>
        </div>
      </div>
    `;
  }

  function summaryCard(price) {
    return `
      <div class="summary-card">
        <h4 class="summary-card-title">Your Order</h4>
        <div class="sc-row"><span>Type</span><strong>${state.artType.charAt(0).toUpperCase()+state.artType.slice(1)}</strong></div>
        <div class="sc-row"><span>Size</span><strong>${state.size}</strong></div>
        ${state.artType==='sketching'?`<div class="sc-row"><span>Persons</span><strong>${state.persons}</strong></div>`:''}
        <div class="sc-row"><span>Delivery</span><strong>${DELIVERY[state.delivery].price===0?'Pickup':DELIVERY[state.delivery].label.split('(')[0].trim()}</strong></div>
        <div class="sc-divider"></div>
        <div class="sc-row total"><span>Total</span><strong>${price.total ? fmt(price.total) : 'TBD'}</strong></div>
        ${price.total?`<div class="sc-row advance"><span>50% Advance</span><strong>${fmt(Math.ceil(price.total/2))}</strong></div>`:''}
      </div>
    `;
  }

  if (document.getElementById('order-step')) {
    renderStep();
  }
});