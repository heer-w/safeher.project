// script.js — SafeHer Frontend Logic
// All API calls go to the Node.js/Express backend

// ─── RIGHTS ACCORDION ─────────────────────────────────────────────────────────
function toggleRight(card) {
  const isOpen = card.classList.contains('open');
  document.querySelectorAll('.right-card.open').forEach(c => c.classList.remove('open'));
  if (!isOpen) card.classList.add('open');
}

// ─── SOS ──────────────────────────────────────────────────────────────────────
function triggerSOS() {
  document.getElementById('sosOverlay').style.display = 'flex';
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      pos => logSOS(pos.coords.latitude, pos.coords.longitude),
      ()  => logSOS(null, null)
    );
  } else {
    logSOS(null, null);
  }
}

function closeSOS() {
  document.getElementById('sosOverlay').style.display = 'none';
}

async function logSOS(lat, lng) {
  try {
    await fetch('/api/sos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ latitude: lat, longitude: lng })
    });
  } catch (err) { console.warn('SOS log failed:', err); }
}

// ─── SHARE LOCATION ───────────────────────────────────────────────────────────
function shareLocation() {
  const name    = document.getElementById('contactName').value.trim();
  const contact = document.getElementById('contactInfo').value.trim();
  const msg     = document.getElementById('locationMsg').value.trim();
  const status  = document.getElementById('locationStatus');

  if (!name || !contact) {
    status.style.color = '#B71C1C';
    status.textContent = '⚠ Please enter a contact name and phone/email.';
    return;
  }

  status.style.color = 'var(--rose)';
  status.textContent = '📡 Getting your location…';

  if (!navigator.geolocation) {
    status.textContent = '❌ Geolocation not supported by your browser.';
    return;
  }

  navigator.geolocation.getCurrentPosition(async pos => {
    const lat = pos.coords.latitude;
    const lng = pos.coords.longitude;

    // Show map preview
    const mapContainer = document.getElementById('map-container');
    const mapFrame = document.getElementById('mapFrame');
    mapFrame.src = `https://maps.google.com/maps?q=${lat},${lng}&z=15&output=embed`;
    mapContainer.style.display = 'block';

    try {
      const res = await fetch('/api/location', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact_name: name, contact_info: contact, message: msg, latitude: lat, longitude: lng })
      });
      const data = await res.json();
      if (data.success) {
        status.style.color = 'green';
        status.innerHTML = `✅ Location shared with <strong>${name}</strong> and saved!<br/><small style="color:var(--gray)">📍 Lat: ${lat.toFixed(5)}, Lng: ${lng.toFixed(5)}</small>`;
      } else {
        status.textContent = '⚠ Location found but could not save to server.';
      }
    } catch (err) {
      status.style.color = 'green';
      status.innerHTML = `✅ Location: ${lat.toFixed(5)}, ${lng.toFixed(5)}<br/><small style="color:var(--gray)">(Server save failed — is the backend running?)</small>`;
    }
  }, () => {
    status.style.color = '#B71C1C';
    status.textContent = '❌ Could not get location. Please allow location access.';
  });
}

// ─── VOICE OF COURAGE ─────────────────────────────────────────────────────────
const categoryLabels = {
  workplace: 'Workplace Harassment',
  domestic:  'Domestic Violence',
  public:    'Public Harassment',
  cyber:     'Cyber Crime',
  stalking:  'Stalking',
  other:     'Other'
};
const avatars = ['🦋','🌸','🕊️','🌺','⭐','🌙','💜','🌷','🔮','🌻'];

function escapeHtml(text) {
  return text.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' });
}

function buildVoiceCard(v) {
  const avatar = avatars[v.id % avatars.length];
  const label  = categoryLabels[v.category] || v.category;
  return `<div class="voice-card">
    <div class="voice-card-meta">
      <div class="voice-avatar">${avatar}</div>
      <span class="voice-category">${label}</span>
      <span class="voice-date">${formatDate(v.created_at)}</span>
    </div>
    <p>${escapeHtml(v.story)}</p>
  </div>`;
}

async function loadVoices() {
  const list = document.getElementById('voicesList');
  try {
    const res  = await fetch('/api/voices');
    const data = await res.json();
    if (data.success && data.data.length > 0) {
      list.innerHTML = data.data.map(buildVoiceCard).join('');
    } else {
      list.innerHTML = '<p style="color:var(--gray);font-size:0.88rem;text-align:center;padding:1rem;">No stories yet. Be the first to share 💜</p>';
    }
  } catch (err) {
    list.innerHTML = '<p style="color:var(--gray);font-size:0.88rem;">Could not load stories. Is the server running?</p>';
  }
}

async function submitVoice() {
  const category = document.getElementById('voiceCategory').value;
  const story    = document.getElementById('voiceText').value.trim();
  const btn      = document.querySelector('#voices .btn-primary');

  if (!story || story.length < 10) {
    alert('Please write at least a few sentences before sharing.');
    return;
  }

  btn.textContent = 'Sharing…';
  btn.disabled    = true;

  try {
    const res  = await fetch('/api/voices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category, story })
    });
    const data = await res.json();

    if (data.success) {
      document.getElementById('voiceText').value = '';
      btn.textContent = '✅ Shared!';
      setTimeout(() => { btn.textContent = 'Share Anonymously →'; btn.disabled = false; }, 2000);
      const list = document.getElementById('voicesList');
      const tmp = document.createElement('div');
      tmp.innerHTML = buildVoiceCard(data.data);
      list.insertBefore(tmp.firstElementChild, list.firstChild);
    } else {
      alert(data.message || 'Could not share. Try again.');
      btn.textContent = 'Share Anonymously →';
      btn.disabled = false;
    }
  } catch (err) {
    alert('Server error. Make sure the backend is running with: node server.js');
    btn.textContent = 'Share Anonymously →';
    btn.disabled = false;
  }
}

// ─── CHATBOT ──────────────────────────────────────────────────────────────────
const botResponses = [
  { keys: ['unsafe','danger','scared','help me','emergency'], reply: `Please call <strong>100 (Police)</strong> or <strong>1091 (Women Helpline)</strong> right now. If you can't speak, use the <a href="#location">Share Location</a> feature. You are not alone. 💜` },
  { keys: ['domestic','husband','partner','abuse','violence at home'], reply: `The <strong>Domestic Violence Act 2005</strong> protects you. Call <strong>181</strong> immediately. You can get a protection order from the court and have the right to stay in your home.` },
  { keys: ['workplace','office','boss','colleague','posh'], reply: `Under the <strong>POSH Act 2013</strong>, your employer must have an Internal Complaints Committee (ICC). File a complaint within 3 months. If no ICC exists, contact the District-level Local Complaints Committee.` },
  { keys: ['cyber','online','morphing','photo','internet','social media'], reply: `Report at <strong>cybercrime.gov.in</strong> or call <strong>1930</strong>. Sharing intimate images without consent = up to 3 years jail. Screenshot everything as evidence.` },
  { keys: ['stalk','following','harass'], reply: `Stalking is a criminal offence under <strong>Section 354D IPC</strong>. Call <strong>100</strong> and file an FIR. First offence: up to 3 years. Repeat: up to 5 years.` },
  { keys: ['fir','police','complaint','report'], reply: `You can file an FIR at <strong>any police station</strong> in India (Zero FIR). Police cannot refuse. For assault, a female officer must record it. If refused, contact the DSP or file online.` },
  { keys: ['rights','law','legal'], reply: `Your key protections:<br/>• Domestic Violence Act 2005<br/>• POSH Act 2013<br/>• Section 354D IPC (stalking)<br/>• IT Act 2000 (cyber crime)<br/>• Article 21 (Privacy)<br/><br/>See <a href="#rights">Your Rights</a> section for details.` },
  { keys: ['helpline','number','emergency number','call'], reply: `Key numbers:<br/>📞 <strong>100</strong> — Police<br/>📞 <strong>1091</strong> — Women Helpline<br/>📞 <strong>181</strong> — Domestic Violence<br/>📞 <strong>1098</strong> — Childline<br/>📞 <strong>1930</strong> — Cyber Crime<br/>📞 <strong>7827170170</strong> — NCW` },
  { keys: ['location','share','gps','track'], reply: `Use the <a href="#location">Share Location</a> section. It gets your GPS and sends a Google Maps link to your trusted contact instantly.` },
  { keys: ['hello','hi','hey','namaste'], reply: `Hello 💜 I'm your SafeHer assistant. Ask me about helplines, legal rights, workplace or cyber harassment, or how to file an FIR.` }
];

function getBotReply(input) {
  const lower = input.toLowerCase();
  for (const rule of botResponses) {
    if (rule.keys.some(k => lower.includes(k))) return rule.reply;
  }
  return `I'm here to help. Could you tell me more? Or call <strong>1091</strong> (Women Helpline, 24×7) directly. 💜`;
}

function addChatMsg(text, type) {
  const messages = document.getElementById('chatMessages');
  const div = document.createElement('div');
  div.className = `chat-msg ${type}`;
  div.innerHTML = `<div class="msg-bubble">${text}</div>`;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const text  = input.value.trim();
  if (!text) return;
  addChatMsg(escapeHtml(text), 'user');
  input.value = '';
  setTimeout(() => addChatMsg(getBotReply(text), 'bot'), 600);
}

function quickChat(text) {
  document.getElementById('chatInput').value = text;
  sendChat();
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', loadVoices);
