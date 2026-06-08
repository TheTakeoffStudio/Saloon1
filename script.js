/* ===================================================================
   MAISON LUMIÈRE — Luxury Salon SaaS
   Modules: Customer Site, Booking, Admin (Dashboard, Appointments,
            POS, Inventory, Services, Stylists, Customers, Reports, Settings)
   Persistence: localStorage
   =================================================================== */

/* =========================== STATE / DB =========================== */
const DB_KEY = 'maison_lumiere_db_v1';
const SESSION_KEY = 'maison_lumiere_session';

const DEFAULT_DATA = {
  services: [
    { id:'sv1', name:'Signature Haircut & Style', desc:'Consultation, hair wash, precision cut & blow-dry.', duration:60, price:1500, category:'Hair', img:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600' },
    { id:'sv2', name:'Beard Sculpt & Shave', desc:'Hot towel, line-up & beard oil finish.', duration:30, price:600, category:'Hair', img:'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600' },
    { id:'sv3', name:'Ayurvedic Hair Spa', desc:'Champi head massage with herbal oil & deep conditioning.', duration:75, price:2500, category:'Spa', img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600' },
    { id:'sv4', name:'Global Hair Colour', desc:'Premium global colour or balayage by master colourist.', duration:150, price:6500, category:'Color', img:'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=600' },
    { id:'sv5', name:'Kumkumadi Gold Facial', desc:'90-minute luxury facial with kumkumadi & 24k gold.', duration:90, price:3500, category:'Skin', img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600' },
    { id:'sv6', name:'Bridal Makeup (HD Airbrush)', desc:'Trial + day-of bridal HD airbrush makeup & draping.', duration:120, price:15000, category:'Bridal', img:'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600' },
    { id:'sv7', name:'Mani–Pedi Deluxe', desc:'Spa mani-pedi with foot scrub & gel polish.', duration:75, price:1800, category:'Nails', img:'https://images.unsplash.com/photo-1610992015732-2449b76344bc?w=600' },
    { id:'sv8', name:'Saundarya Signature Package', desc:'Haircut, colour refresh, facial, mani-pedi & blow-dry.', duration:240, price:12000, category:'Package', img:'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=600' },

  ],
  stylists: [
    { id:'st1', name:'Arjun Mehta', specialty:'Master Colourist', rating:4.9, photo:'https://images.unsplash.com/photo-1607746882042-944635dfe10e?w=400', active:true, services:['sv1','sv4','sv8'] },
    { id:'st2', name:'Priya Sharma', specialty:'Senior Hair Stylist', rating:4.8, photo:'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400', active:true, services:['sv1','sv3','sv8'] },
    { id:'st3', name:'Rohit Kapoor', specialty:'Barber & Grooming', rating:4.9, photo:'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', active:true, services:['sv1','sv2'] },
    { id:'st4', name:'Aisha Khan', specialty:'Skin & Beauty Therapist', rating:5.0, photo:'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', active:true, services:['sv5','sv7'] },
    { id:'st5', name:'Meera Nair', specialty:'Bridal & HD Makeup Artist', rating:4.9, photo:'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400', active:true, services:['sv6','sv5'] },
  ],
  products: [
    { id:'p1', name:'Forest Essentials Bhringraj Shampoo', sku:'FE-001', category:'Hair', stock:18, lowAt:5, cost:1200, price:2200, supplier:'Forest Essentials' },
    { id:'p2', name:'Kérastase Nutritive Hair Mask', sku:'KE-002', category:'Hair', stock:4, lowAt:5, cost:1800, price:3200, supplier:'L\'Oréal India' },
    { id:'p3', name:'Kama Ayurveda Vitamin C Serum', sku:'KA-010', category:'Skin', stock:22, lowAt:8, cost:2000, price:3800, supplier:'Kama Ayurveda' },
    { id:'p4', name:'OPI Gel Polish — Rosewood', sku:'OPI-203', category:'Nails', stock:0, lowAt:6, cost:550, price:1200, supplier:'OPI India' },
    { id:'p5', name:'Forest Essentials Argan Hair Oil 100ml', sku:'FE-100', category:'Hair', stock:14, lowAt:5, cost:1100, price:2400, supplier:'Forest Essentials' },
    { id:'p6', name:'Mulberry Silk Pillowcase', sku:'MS-PIL', category:'Retail', stock:9, lowAt:3, cost:1800, price:4500, supplier:'Mayraa Naturals' },

  ],
  customers: [],
  appointments: [],
  invoices: [],
  settings: {
    salonName:'Saundarya Luxe Salon & Spa',
    currency:'₹',
    taxRate:18,
    timings:'Tue–Sun · 10:00 – 21:00',
    whatsapp:'919820012345',
    adminUser:'admin',
    adminPass:'admin',
  },

};

let DB = loadDB();

function loadDB(){
  try{
    const raw = localStorage.getItem(DB_KEY);
    if(!raw) return structuredClone(DEFAULT_DATA);
    const parsed = JSON.parse(raw);
    // backfill missing keys
    return Object.assign(structuredClone(DEFAULT_DATA), parsed, {
      settings:Object.assign({}, DEFAULT_DATA.settings, parsed.settings||{})
    });
  }catch(e){ return structuredClone(DEFAULT_DATA); }
}
function saveDB(){ localStorage.setItem(DB_KEY, JSON.stringify(DB)); }
function uid(prefix='id'){ return prefix+'_'+Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-3); }
function $(s,r=document){ return r.querySelector(s); }
function $$(s,r=document){ return Array.from(r.querySelectorAll(s)); }
function fmt(n){ return DB.settings.currency + Number(n||0).toLocaleString('en-IN', {maximumFractionDigits:0}); }

function tpl(id){ return document.getElementById(id).content.cloneNode(true); }
function el(html){ const d=document.createElement('div'); d.innerHTML=html.trim(); return d.firstElementChild; }
function fmtDate(d){ if(!d) return ''; const dt=new Date(d); return dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}); }
function fmtTime(t){ return t; }
function todayISO(){ return new Date().toISOString().slice(0,10); }

/* =========================== TOAST =========================== */
function toast(title, msg='', type='info'){
  const icons={info:'◆',success:'✓',warn:'!',error:'✕'};
  const t = el(`<div class="toast ${type}"><div class="icn">${icons[type]||'◆'}</div><div><div class="ttl">${title}</div>${msg?`<div class="msg">${msg}</div>`:''}</div></div>`);
  $('#toastContainer').appendChild(t);
  setTimeout(()=>t.remove(), 4200);
}

/* =========================== ROUTING =========================== */
const app = $('#app');
function render(view){
  app.innerHTML='';
  if(view==='site') renderSite();
  else if(view==='login') renderLogin();
  else if(view==='admin') renderAdmin();
}
function isLoggedIn(){ return sessionStorage.getItem(SESSION_KEY)==='1'; }

/* =========================== SITE =========================== */
function renderSite(){
  app.appendChild(tpl('tpl-site'));
  $('#year').textContent = new Date().getFullYear();
  // Services
  const sg = $('#serviceGrid'); sg.innerHTML='';
  DB.services.forEach(s=>{
    sg.appendChild(el(`
      <article class="glass-card service-card">
        <div class="img" style="background-image:url('${s.img}')"></div>
        <div class="body">
          <h3>${s.name}</h3>
          <p class="desc">${s.desc}</p>
          <div class="meta"><span>${s.duration} min</span><span>${s.category}</span></div>
          <div class="row-flex" style="justify-content:space-between">
            <span class="price">${fmt(s.price)}</span>
            <button class="btn btn-gold btn-sm" data-book-service="${s.id}">Book</button>
          </div>
        </div>
      </article>`));
  });
  // Stylists
  const sl = $('#stylistGrid'); sl.innerHTML='';
  DB.stylists.filter(s=>s.active).forEach(s=>{
    sl.appendChild(el(`
      <article class="glass-card stylist-card">
        <div class="stylist-avatar" style="background-image:url('${s.photo}')"></div>
        <h3>${s.name}</h3>
        <div class="specialty">${s.specialty}</div>
        <div class="stars">${'★'.repeat(Math.round(s.rating))}<span class="muted" style="margin-left:.4rem">${s.rating}</span></div>
        <div class="avail-row"><span class="avail-dot"></span>Available today</div>
      </article>`));
  });

  // Events
  document.addEventListener('click', siteClickHandler);
}

function siteClickHandler(e){
  const a = e.target.closest('[data-action]');
  if(a){
    if(a.dataset.action==='start-booking'){ openBooking(); }
    if(a.dataset.action==='open-admin'){ document.removeEventListener('click', siteClickHandler); render(isLoggedIn()?'admin':'login'); }
    if(a.dataset.action==='close-modal'){ closeBooking(); }
  }
  const bs = e.target.closest('[data-book-service]');
  if(bs){ openBooking(bs.dataset.bookService); }
  const ss = e.target.closest('[data-scroll]');
  if(ss){ const t=$(ss.dataset.scroll); if(t) t.scrollIntoView({behavior:'smooth'}); }
}

/* =========================== BOOKING FLOW =========================== */
let booking = null;
function openBooking(preselectId){
  booking = { step:1, serviceId:preselectId||null, stylistId:null, date:null, slot:null, customer:{} };
  const m = tpl('tpl-booking');
  document.body.appendChild(m);
  renderBookingStep();
}
function closeBooking(){
  $('.modal-overlay')?.remove();
  booking=null;
}
function renderBookingStep(){
  $$('.booking-steps .step').forEach(s=>{
    const n=Number(s.dataset.step);
    s.classList.toggle('active', n===booking.step);
    s.classList.toggle('done', n<booking.step);
  });
  const body = $('#bookingBody');
  if(booking.step===1) body.innerHTML = renderStepService();
  if(booking.step===2) body.innerHTML = renderStepStylist();
  if(booking.step===3) body.innerHTML = renderStepTime();
  if(booking.step===4) body.innerHTML = renderStepDetails();
  if(booking.step===5) body.innerHTML = renderStepConfirm();
  attachBookingHandlers();
}

function renderStepService(){
  return `<h3>Choose your service</h3><p>Select one signature offering to begin.</p>
    <div class="choose-grid">
      ${DB.services.map(s=>`
        <div class="choose-card ${booking.serviceId===s.id?'selected':''}" data-pick-service="${s.id}">
          <div class="title">${s.name}</div>
          <div class="sub">${s.duration} min · ${s.category}</div>
          <div class="price">${fmt(s.price)}</div>
        </div>`).join('')}
    </div>
    <div class="booking-nav"><span></span><button class="btn btn-gold" data-next ${booking.serviceId?'':'disabled'}>Continue →</button></div>`;
}
function renderStepStylist(){
  const svc=booking.serviceId;
  const eligible = DB.stylists.filter(s=>s.active && (!svc || s.services.includes(svc)));
  return `<h3>Choose your artist</h3><p>Pick a specialist for your visit.</p>
    <div class="choose-grid">
      <div class="choose-card ${booking.stylistId==='any'?'selected':''}" data-pick-stylist="any">
        <div class="title">Any available artist</div>
        <div class="sub">We'll match you with the best fit</div>
      </div>
      ${eligible.map(s=>`
        <div class="choose-card ${booking.stylistId===s.id?'selected':''}" data-pick-stylist="${s.id}">
          <div class="title">${s.name}</div>
          <div class="sub">${s.specialty} · ★ ${s.rating}</div>
        </div>`).join('')}
    </div>
    <div class="booking-nav"><button class="btn btn-ghost" data-prev>← Back</button><button class="btn btn-gold" data-next ${booking.stylistId?'':'disabled'}>Continue →</button></div>`;
}
function renderStepTime(){
  return `<h3>Pick a date & time</h3><p>Slots refresh in real-time.</p>
    ${renderCalendar()}
    <div style="margin-top:1rem">${booking.date?renderSlots():'<p class="muted">Choose a date to see times.</p>'}</div>
    <div class="booking-nav"><button class="btn btn-ghost" data-prev>← Back</button><button class="btn btn-gold" data-next ${booking.date&&booking.slot?'':'disabled'}>Continue →</button></div>`;
}
function renderCalendar(){
  const today=new Date(); today.setHours(0,0,0,0);
  const year=today.getFullYear(), month=today.getMonth();
  const first=new Date(year,month,1); const startDow=first.getDay();
  const days=new Date(year,month+1,0).getDate();
  let cells='';
  ['S','M','T','W','T','F','S'].forEach(d=>cells+=`<div class="cal-head">${d}</div>`);
  for(let i=0;i<startDow;i++) cells+=`<div></div>`;
  for(let d=1;d<=days;d++){
    const date=new Date(year,month,d); const iso=date.toISOString().slice(0,10);
    const disabled = date<today;
    const isToday = date.getTime()===today.getTime();
    const selected = booking.date===iso;
    cells+=`<div class="cal-day ${disabled?'disabled':''} ${isToday?'today':''} ${selected?'selected':''}" ${disabled?'':`data-pick-date="${iso}"`}>${d}</div>`;
  }
  return `<div class="calendar">${cells}</div>`;
}
function renderSlots(){
  const slots = ['10:00','10:30','11:00','11:30','12:00','13:00','13:30','14:00','14:30','15:00','15:30','16:00','17:00','17:30','18:00','18:30','19:00'];
  const booked = DB.appointments.filter(a=>a.date===booking.date && a.status!=='Cancelled' && (booking.stylistId==='any'||a.stylistId===booking.stylistId)).map(a=>a.slot);
  return `<div class="slots">${slots.map(s=>{
    const isBooked = booked.includes(s);
    const sel = booking.slot===s;
    return `<div class="slot ${isBooked?'booked':''} ${sel?'selected':''}" ${isBooked?'':`data-pick-slot="${s}"`}>${s}</div>`;
  }).join('')}</div>`;
}
function renderStepDetails(){
  const c=booking.customer;
  return `<h3>Your details</h3><p>So we can confirm and prep for your visit.</p>
    <form id="custForm" class="form">
      <label>Full name<input name="name" value="${c.name||''}" required/></label>
      <div class="row">
        <label>Phone<input name="phone" value="${c.phone||''}" required/></label>
        <label>Email<input name="email" type="email" value="${c.email||''}" required/></label>
      </div>
      <label>Notes (optional)<textarea name="notes" rows="3">${c.notes||''}</textarea></label>
    </form>
    <div class="booking-nav"><button class="btn btn-ghost" data-prev>← Back</button><button class="btn btn-gold" data-submit-cust>Continue →</button></div>`;
}
function renderStepConfirm(){
  const svc=DB.services.find(s=>s.id===booking.serviceId);
  const st = booking.stylistId==='any'?{name:'First available'}:DB.stylists.find(s=>s.id===booking.stylistId);
  const c=booking.customer;
  // Save booking
  if(!booking.saved){
    const cust = upsertCustomer(c);
    const apt = {
      id: 'BK-'+Date.now().toString(36).toUpperCase(),
      serviceId:svc.id, serviceName:svc.name, price:svc.price, duration:svc.duration,
      stylistId:booking.stylistId, stylistName:st.name,
      date:booking.date, slot:booking.slot,
      customerId:cust.id, customerName:c.name, phone:c.phone, email:c.email, notes:c.notes||'',
      status:'Pending', createdAt:Date.now(),
    };
    DB.appointments.unshift(apt);
    saveDB(); booking.saved = apt;
    toast('Booking received','Confirmation sent to your email','success');
  }
  const apt = booking.saved;
  const waText = encodeURIComponent(`Hi ${DB.settings.salonName}! Confirming booking ${apt.id} for ${svc.name} on ${fmtDate(apt.date)} at ${apt.slot}.`);
  const calDates = (()=>{ // simple ICS date
    const start = new Date(`${apt.date}T${apt.slot}:00`);
    const end = new Date(start.getTime()+svc.duration*60000);
    const f = d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
    return `${f(start)}/${f(end)}`;
  })();
  const gcal = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(svc.name+' — '+DB.settings.salonName)}&dates=${calDates}&details=Booking%20${apt.id}`;
  return `<div class="confirm-anim">
      <div class="check-circle">✓</div>
      <h3>You're booked.</h3>
      <p class="muted">A confirmation has been sent to ${c.email}.</p>
      <div class="summary-list">
        <div class="row"><span>Booking ID</span><strong>${apt.id}</strong></div>
        <div class="row"><span>Service</span><span>${svc.name}</span></div>
        <div class="row"><span>Artist</span><span>${st.name}</span></div>
        <div class="row"><span>When</span><span>${fmtDate(apt.date)} · ${apt.slot}</span></div>
        <div class="row"><span>Duration</span><span>${svc.duration} min</span></div>
        <div class="row"><span>Estimated total</span><span>${fmt(svc.price)}</span></div>
      </div>
      <div class="confirm-actions">
        <a class="btn btn-gold" href="https://wa.me/${DB.settings.whatsapp}?text=${waText}" target="_blank">WhatsApp Confirm</a>
        <a class="btn btn-outline" href="${gcal}" target="_blank">Add to Calendar</a>
        <button class="btn btn-ghost" data-action="close-modal">Done</button>
      </div>
    </div>`;
}

function attachBookingHandlers(){
  $$('[data-pick-service]').forEach(c=>c.onclick=()=>{ booking.serviceId=c.dataset.pickService; renderBookingStep(); });
  $$('[data-pick-stylist]').forEach(c=>c.onclick=()=>{ booking.stylistId=c.dataset.pickStylist; renderBookingStep(); });
  $$('[data-pick-date]').forEach(c=>c.onclick=()=>{ booking.date=c.dataset.pickDate; booking.slot=null; renderBookingStep(); });
  $$('[data-pick-slot]').forEach(c=>c.onclick=()=>{ booking.slot=c.dataset.pickSlot; renderBookingStep(); });
  $('[data-next]')?.addEventListener('click', ()=>{ if(booking.step<5){ booking.step++; renderBookingStep(); }});
  $('[data-prev]')?.addEventListener('click', ()=>{ if(booking.step>1){ booking.step--; renderBookingStep(); }});
  $('[data-submit-cust]')?.addEventListener('click', ()=>{
    const f = $('#custForm');
    if(!f.checkValidity()){ f.reportValidity(); return; }
    const fd = new FormData(f);
    booking.customer = Object.fromEntries(fd.entries());
    booking.step=5; renderBookingStep();
  });
}

function upsertCustomer(c){
  let ex = DB.customers.find(x=>x.phone===c.phone || x.email===c.email);
  if(ex){
    ex.name=c.name; ex.email=c.email; ex.phone=c.phone;
    ex.visits = (ex.visits||0)+1;
  }else{
    ex = { id:uid('cu'), name:c.name, email:c.email, phone:c.phone, visits:1, spent:0, loyalty:0, notes:'', createdAt:Date.now() };
    DB.customers.push(ex);
  }
  saveDB(); return ex;
}

/* =========================== LOGIN =========================== */
function renderLogin(){
  app.appendChild(tpl('tpl-login'));
  $('#loginForm').onsubmit = e=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    if(fd.get('username')===DB.settings.adminUser && fd.get('password')===DB.settings.adminPass){
      sessionStorage.setItem(SESSION_KEY,'1');
      toast('Welcome back','Signed in successfully','success');
      render('admin');
    }else{
      toast('Invalid credentials','Try admin / admin','error');
    }
  };
  $('[data-action="go-site"]').onclick = ()=>render('site');
}

/* =========================== ADMIN =========================== */
let currentView='dashboard';
function renderAdmin(){
  if(!isLoggedIn()){ render('login'); return; }
  app.appendChild(tpl('tpl-admin'));
  $('#sideNav').addEventListener('click', e=>{
    const b=e.target.closest('button[data-view]'); if(!b) return;
    $$('#sideNav button').forEach(x=>x.classList.remove('active'));
    b.classList.add('active');
    currentView=b.dataset.view; renderAdminView();
  });
  document.addEventListener('click', adminClickHandler);
  renderAdminView();
}
function adminClickHandler(e){
  const a=e.target.closest('[data-action]'); if(!a) return;
  if(a.dataset.action==='logout'){
    sessionStorage.removeItem(SESSION_KEY);
    document.removeEventListener('click', adminClickHandler);
    toast('Signed out','','info'); render('site');
  }
  if(a.dataset.action==='new-bill'){
    $$('#sideNav button').forEach(x=>x.classList.toggle('active',x.dataset.view==='pos'));
    currentView='pos'; renderAdminView();
  }
  if(a.dataset.action==='close-modal'){ $('.modal-overlay')?.remove(); }
}
function setTopTitle(eyebrow,title){
  $('#topEyebrow').textContent=eyebrow; $('#topTitle').textContent=title;
}
function renderAdminView(){
  const v=$('#adminView');
  v.innerHTML='';
  const map = {dashboard:viewDashboard,appointments:viewAppointments,pos:viewPOS,inventory:viewInventory,services:viewServices,stylists:viewStylists,customers:viewCustomers,reports:viewReports,settings:viewSettings};
  (map[currentView]||viewDashboard)(v);
}

/* ---------- DASHBOARD ---------- */
function viewDashboard(v){
  setTopTitle('Overview','Dashboard');
  const today=todayISO();
  const todays = DB.appointments.filter(a=>a.date===today);
  const todayRev = DB.invoices.filter(i=>i.date===today).reduce((s,i)=>s+i.total,0);
  const pending = DB.appointments.filter(a=>a.status==='Pending').length;
  const upcoming = DB.appointments.filter(a=>a.date>=today && a.status!=='Cancelled').length;
  const most = bestService();
  const activeStaff = DB.stylists.filter(s=>s.active).length;

  v.innerHTML = `
    <div class="kpi-grid">
      ${kpi('Today\'s bookings', todays.length, '+12% vs yesterday')}
      ${kpi('Today\'s revenue', fmt(todayRev), '+8.4%')}
      ${kpi('Upcoming', upcoming,'next 7 days')}
      ${kpi('Pending approval', pending, pending?'needs attention':'all clear')}
      ${kpi('Top service', most?most.name:'—', most?`${most.count} bookings`:'')}
      ${kpi('Active artists', activeStaff,'on roster')}
    </div>

    <div class="panel-grid">
      <div class="panel glass">
        <h3>Revenue · last 7 days</h3>
        ${revenueChart()}
      </div>
      <div class="panel glass">
        <h3>Live activity</h3>
        <div class="feed">${activityFeed()}</div>
      </div>
    </div>

    <div class="panel glass" style="margin-top:1.2rem">
      <div class="spread"><h3>Today's appointments</h3><button class="btn btn-outline btn-sm" data-action="new-bill">+ Walk-in Bill</button></div>
      ${appointmentTable(todays)}
    </div>`;
  // Animated counters
  $$('.kpi .value').forEach(animateCounter);
}
function kpi(label,value,delta=''){
  return `<div class="kpi glass"><div class="label">${label}</div><div class="value">${value}</div>${delta?`<div class="delta">${delta}</div>`:''}</div>`;
}
function animateCounter(node){
  const raw=node.textContent; const m=raw.match(/([\$£€]?)([\d,.]+)/);
  if(!m) return;
  const prefix=m[1]; const target=parseFloat(m[2].replace(/,/g,''));
  if(isNaN(target)) return;
  let cur=0; const step=target/30;
  const tick=()=>{ cur+=step; if(cur>=target){ node.textContent=prefix+(target%1?target.toFixed(2):Math.round(target)); return; } node.textContent=prefix+(target%1?cur.toFixed(2):Math.round(cur)); requestAnimationFrame(tick); };
  tick();
}
function revenueChart(){
  const days=[]; const today=new Date();
  for(let i=6;i>=0;i--){ const d=new Date(today); d.setDate(today.getDate()-i); days.push(d.toISOString().slice(0,10)); }
  const data = days.map(d=>({ d, v:DB.invoices.filter(i=>i.date===d).reduce((s,i)=>s+i.total,0) }));
  const max=Math.max(...data.map(x=>x.v),100);
  return `<div class="chart">${data.map(x=>{
    const h=(x.v/max)*100;
    const label=new Date(x.d).toLocaleDateString('en',{weekday:'short'});
    return `<div class="bar" style="height:${h}%" data-label="${label}" data-value="${fmt(x.v)}"></div>`;
  }).join('')}</div>`;
}
function activityFeed(){
  const items=[];
  DB.appointments.slice(0,4).forEach(a=>items.push({t:`New booking ${a.id}`, m:`${a.customerName} · ${a.serviceName}`, time:a.createdAt}));
  DB.invoices.slice(0,4).forEach(i=>items.push({t:`Payment ${fmt(i.total)}`, m:`Invoice ${i.id} · ${i.method}`, time:i.createdAt}));
  items.sort((a,b)=>b.time-a.time);
  if(!items.length) return `<div class="empty">No activity yet.</div>`;
  return items.slice(0,8).map(x=>`<div class="feed-item"><div class="dot"></div><div><div>${x.t}</div><div class="meta">${x.m} · ${timeAgo(x.time)}</div></div></div>`).join('');
}
function timeAgo(ts){ const s=(Date.now()-ts)/1000; if(s<60) return 'just now'; if(s<3600) return Math.floor(s/60)+'m ago'; if(s<86400) return Math.floor(s/3600)+'h ago'; return Math.floor(s/86400)+'d ago'; }
function bestService(){
  const m={}; DB.appointments.forEach(a=>{ m[a.serviceName]=(m[a.serviceName]||0)+1; });
  const sorted=Object.entries(m).sort((a,b)=>b[1]-a[1]);
  return sorted.length?{name:sorted[0][0],count:sorted[0][1]}:null;
}

/* ---------- APPOINTMENTS ---------- */
function viewAppointments(v){
  setTopTitle('Schedule','Appointments');
  v.innerHTML = `
    <div class="panel glass">
      <div class="filters">
        <input id="aSearch" placeholder="Search name, ID, phone..."/>
        <input type="date" id="aDate"/>
        <select id="aStylist"><option value="">All artists</option>${DB.stylists.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select>
        <select id="aService"><option value="">All services</option>${DB.services.map(s=>`<option value="${s.id}">${s.name}</option>`).join('')}</select>
        <select id="aStatus"><option value="">All statuses</option>${['Pending','Confirmed','Completed','Cancelled'].map(s=>`<option>${s}</option>`).join('')}</select>
        <button class="btn btn-ghost btn-sm" id="aClear">Clear</button>
      </div>
      <div id="aTableWrap">${appointmentTable(DB.appointments)}</div>
    </div>`;
  const re=()=>{
    const q=$('#aSearch').value.toLowerCase(), dt=$('#aDate').value, ss=$('#aStylist').value, sv=$('#aService').value, st=$('#aStatus').value;
    let rows=DB.appointments.filter(a=>
      (!q||(a.customerName+a.id+a.phone).toLowerCase().includes(q)) &&
      (!dt||a.date===dt) && (!ss||a.stylistId===ss) && (!sv||a.serviceId===sv) && (!st||a.status===st));
    $('#aTableWrap').innerHTML=appointmentTable(rows);
  };
  ['aSearch','aDate','aStylist','aService','aStatus'].forEach(id=>$('#'+id).oninput=re);
  $('#aClear').onclick=()=>{['aSearch','aDate','aStylist','aService','aStatus'].forEach(id=>$('#'+id).value=''); re();};
}
function appointmentTable(rows){
  if(!rows.length) return `<div class="empty">No appointments to show.</div>`;
  return `<div class="table-wrap"><table>
    <thead><tr><th>ID</th><th>Customer</th><th>Service</th><th>Artist</th><th>Date</th><th>Slot</th><th>Status</th><th>Actions</th></tr></thead>
    <tbody>
    ${rows.map(a=>`<tr>
      <td><strong>${a.id}</strong></td>
      <td>${a.customerName}<br/><span class="muted" style="font-size:.75rem">${a.phone}</span></td>
      <td>${a.serviceName}<br/><span class="muted" style="font-size:.75rem">${fmt(a.price)}</span></td>
      <td>${a.stylistName}</td>
      <td>${fmtDate(a.date)}</td>
      <td>${a.slot}</td>
      <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
      <td>
        <select data-apt-status="${a.id}" style="background:transparent;border:1px solid var(--line);border-radius:6px;padding:.25rem;font-size:.75rem">
          ${['Pending','Confirmed','Completed','Cancelled'].map(s=>`<option ${s===a.status?'selected':''}>${s}</option>`).join('')}
        </select>
        <button class="btn btn-sm btn-gold" data-apt-bill="${a.id}" style="margin-left:.3rem">Bill</button>
      </td>
    </tr>`).join('')}
    </tbody></table></div>`;
}
document.addEventListener('change', e=>{
  const s=e.target.closest('[data-apt-status]');
  if(s){ const a=DB.appointments.find(x=>x.id===s.dataset.aptStatus); if(a){ a.status=s.value; saveDB(); toast('Status updated', a.id+' → '+a.value,'success'); }}
});
document.addEventListener('click', e=>{
  const b=e.target.closest('[data-apt-bill]');
  if(b){ const a=DB.appointments.find(x=>x.id===b.dataset.aptBill); if(a){ openPOSFromAppointment(a); } }
});

/* ---------- POS ---------- */
let cart = { items:[], discount:0, coupon:'', method:'Cash', customer:null, appointmentId:null };
let posTab = 'services';
function viewPOS(v){
  setTopTitle('Sales','POS Billing');
  v.innerHTML = `
    <div class="pos-grid">
      <div class="pos-catalog glass">
        <div class="pos-tabs">
          <button class="${posTab==='services'?'active':''}" data-pos-tab="services">Services</button>
          <button class="${posTab==='products'?'active':''}" data-pos-tab="products">Products</button>
        </div>
        <input id="posSearch" placeholder="Search..." style="width:100%;padding:.6rem .9rem;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid var(--line);color:var(--text);margin-bottom:.7rem"/>
        <div class="pos-items" id="posItems"></div>
      </div>
      <div class="cart glass">
        <h3>Current Bill</h3>
        <div style="font-size:.78rem;color:var(--muted)">Customer: ${cart.customer?cart.customer.name:'Walk-in'}</div>
        <div class="cart-list" id="cartList"></div>
        <div>
          <label class="muted" style="font-size:.75rem">Discount (${DB.settings.currency})</label>
          <input id="discount" type="number" min="0" value="${cart.discount}" style="width:100%;padding:.5rem;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid var(--line);color:var(--text)"/>
        </div>
        <div>
          <label class="muted" style="font-size:.75rem">Coupon</label>
          <input id="coupon" placeholder="WELCOME10" value="${cart.coupon}" style="width:100%;padding:.5rem;border-radius:8px;background:rgba(255,255,255,0.04);border:1px solid var(--line);color:var(--text)"/>
        </div>
        <div class="pay-methods" id="payMethods">
          ${['Cash','UPI','Card','Split'].map(m=>`<button class="${cart.method===m?'active':''}" data-method="${m}">${m}</button>`).join('')}
        </div>
        <div class="cart-totals" id="cartTotals"></div>
        <button class="btn btn-gold btn-block" id="checkoutBtn">Complete Sale</button>
        <button class="btn btn-ghost btn-block" id="clearCart">Clear</button>
      </div>
    </div>`;
  renderPOSItems(); renderCart();
  $('#posSearch').oninput=renderPOSItems;
  $$('[data-pos-tab]').forEach(b=>b.onclick=()=>{posTab=b.dataset.posTab; viewPOS(v);});
  $('#discount').oninput=e=>{cart.discount=parseFloat(e.target.value)||0; renderCart();};
  $('#coupon').oninput=e=>{cart.coupon=e.target.value; renderCart();};
  $('#payMethods').onclick=e=>{const b=e.target.closest('[data-method]'); if(b){ cart.method=b.dataset.method; viewPOS(v); }};
  $('#clearCart').onclick=()=>{cart={items:[],discount:0,coupon:'',method:'Cash',customer:null,appointmentId:null}; viewPOS(v);};
  $('#checkoutBtn').onclick=checkout;
}
function renderPOSItems(){
  const q=($('#posSearch')?.value||'').toLowerCase();
  const items = posTab==='services'
    ? DB.services.filter(s=>s.name.toLowerCase().includes(q))
    : DB.products.filter(p=>p.name.toLowerCase().includes(q));
  $('#posItems').innerHTML = items.map(i=>{
    const stock = posTab==='products'?`<div class="stock">${i.stock} in stock</div>`:'';
    const disabled = posTab==='products' && i.stock<=0;
    return `<div class="pos-item" data-add="${i.id}" data-kind="${posTab}" style="${disabled?'opacity:.4;pointer-events:none':''}">
      <div class="name">${i.name}</div>
      <div class="price">${fmt(i.price)}</div>${stock}</div>`;
  }).join('') || '<div class="empty">Nothing here.</div>';
  $$('[data-add]').forEach(b=>b.onclick=()=>addToCart(b.dataset.kind, b.dataset.add));
}
function addToCart(kind,id){
  const src = kind==='services'?DB.services:DB.products;
  const it = src.find(x=>x.id===id); if(!it) return;
  const ex = cart.items.find(c=>c.id===id);
  if(ex){ ex.qty++; } else { cart.items.push({id:it.id,name:it.name,price:it.price,qty:1,kind}); }
  renderCart();
}
function renderCart(){
  if(!$('#cartList')) return;
  if(!cart.items.length){ $('#cartList').innerHTML='<div class="empty">Add items to begin.</div>'; }
  else $('#cartList').innerHTML = cart.items.map(c=>`
    <div class="cart-row">
      <div class="cn"><div class="nm">${c.name}</div><div class="pr">${fmt(c.price)}</div></div>
      <div class="qty"><button data-q="-" data-id="${c.id}">−</button><span>${c.qty}</span><button data-q="+" data-id="${c.id}">+</button></div>
      <strong>${fmt(c.price*c.qty)}</strong>
    </div>`).join('');
  $$('[data-q]').forEach(b=>b.onclick=()=>{
    const it=cart.items.find(c=>c.id===b.dataset.id);
    if(b.dataset.q==='+') it.qty++; else { it.qty--; if(it.qty<=0) cart.items=cart.items.filter(c=>c!==it); }
    renderCart();
  });
  const sub = cart.items.reduce((s,c)=>s+c.price*c.qty,0);
  let couponDisc=0;
  if(cart.coupon.toUpperCase()==='WELCOME10') couponDisc=sub*0.1;
  const afterDisc = Math.max(0, sub - cart.discount - couponDisc);
  const tax = afterDisc*(DB.settings.taxRate/100);
  const total = afterDisc+tax;
  $('#cartTotals').innerHTML = `
    <div class="tr"><span>Subtotal</span><span>${fmt(sub)}</span></div>
    <div class="tr"><span>Discount</span><span>−${fmt(cart.discount+couponDisc)}</span></div>
    <div class="tr"><span>Tax (${DB.settings.taxRate}%)</span><span>${fmt(tax)}</span></div>
    <div class="tr grand"><span>Total</span><span>${fmt(total)}</span></div>`;
  cart._totals = { sub, discount:cart.discount+couponDisc, tax, total };
}
function openPOSFromAppointment(a){
  cart = { items:[{id:a.serviceId,name:a.serviceName,price:a.price,qty:1,kind:'services'}], discount:0, coupon:'', method:'Cash', customer:{id:a.customerId,name:a.customerName,phone:a.phone}, appointmentId:a.id };
  $$('#sideNav button').forEach(x=>x.classList.toggle('active',x.dataset.view==='pos'));
  currentView='pos'; renderAdminView();
  toast('Bill loaded','From appointment '+a.id,'success');
}
function checkout(){
  if(!cart.items.length){ toast('Empty cart','Add at least one item','warn'); return; }
  const t = cart._totals;
  const inv = {
    id:'INV-'+Date.now().toString(36).toUpperCase(),
    date:todayISO(), createdAt:Date.now(),
    items:JSON.parse(JSON.stringify(cart.items)),
    sub:t.sub, discount:t.discount, tax:t.tax, total:t.total,
    method:cart.method, customer:cart.customer||{name:'Walk-in'},
    appointmentId:cart.appointmentId, staff:DB.settings.adminUser,
  };
  DB.invoices.unshift(inv);
  // reduce stock
  cart.items.forEach(c=>{
    if(c.kind==='products'){
      const p=DB.products.find(x=>x.id===c.id);
      if(p){ p.stock=Math.max(0,p.stock-c.qty); if(p.stock<=p.lowAt) toast('Low stock', p.name,'warn'); }
    }
  });
  // mark appointment completed & accrue spending
  if(cart.appointmentId){
    const a=DB.appointments.find(x=>x.id===cart.appointmentId);
    if(a) a.status='Completed';
  }
  if(cart.customer?.id){
    const cu=DB.customers.find(x=>x.id===cart.customer.id);
    if(cu){ cu.spent=(cu.spent||0)+t.total; cu.loyalty=(cu.loyalty||0)+Math.floor(t.total/10); }
  }
  saveDB();
  toast('Payment received', fmt(t.total)+' · '+cart.method,'success');
  showReceipt(inv);
  cart={items:[],discount:0,coupon:'',method:'Cash',customer:null,appointmentId:null};
}
function showReceipt(inv){
  const modal = el(`<div class="modal-overlay"><div class="modal glass">
    <button class="modal-close" data-action="close-modal">✕</button>
    <div id="printReceipt"><div class="receipt">
      <h3>${DB.settings.salonName}</h3>
      <div class="center" style="font-size:.7rem">9 Beverly Lane · Beverly Hills</div>
      <hr/>
      <div class="r-row"><span>Bill #</span><span>${inv.id}</span></div>
      <div class="r-row"><span>Date</span><span>${fmtDate(inv.date)} ${new Date(inv.createdAt).toLocaleTimeString()}</span></div>
      <div class="r-row"><span>Staff</span><span>${inv.staff}</span></div>
      <div class="r-row"><span>Customer</span><span>${inv.customer.name}</span></div>
      <hr/>
      ${inv.items.map(i=>`<div class="r-row"><span>${i.name} × ${i.qty}</span><span>${fmt(i.price*i.qty)}</span></div>`).join('')}
      <hr/>
      <div class="r-row"><span>Subtotal</span><span>${fmt(inv.sub)}</span></div>
      <div class="r-row"><span>Discount</span><span>−${fmt(inv.discount)}</span></div>
      <div class="r-row"><span>Tax</span><span>${fmt(inv.tax)}</span></div>
      <div class="r-row r-total"><span>TOTAL</span><span>${fmt(inv.total)}</span></div>
      <div class="r-row"><span>Paid via</span><span>${inv.method}</span></div>
      <hr/>
      <div class="center" style="font-size:.75rem">Thank you for visiting<br/>${DB.settings.salonName}</div>
    </div></div>
    <div class="confirm-actions" style="margin-top:1.2rem">
      <button class="btn btn-gold" onclick="window.print()">Print Receipt</button>
      <button class="btn btn-outline" id="dlInv">Download</button>
      <button class="btn btn-ghost" data-action="close-modal">Close</button>
    </div>
  </div></div>`);
  document.body.appendChild(modal);
  modal.querySelector('#dlInv').onclick=()=>{
    const blob=new Blob([modal.querySelector('#printReceipt').innerText],{type:'text/plain'});
    const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`${inv.id}.txt`; a.click();
  };
}

/* ---------- INVENTORY ---------- */
function viewInventory(v){
  setTopTitle('Stock','Inventory');
  const low = DB.products.filter(p=>p.stock<=p.lowAt).length;
  const oos = DB.products.filter(p=>p.stock===0).length;
  v.innerHTML = `
    <div class="kpi-grid">
      ${kpi('Total SKUs', DB.products.length)}
      ${kpi('Low stock', low,'≤ threshold')}
      ${kpi('Out of stock', oos,'restock now')}
      ${kpi('Inventory value', fmt(DB.products.reduce((s,p)=>s+p.stock*p.cost,0)))}
    </div>
    <div class="panel glass">
      <div class="spread"><h3>Products</h3><button class="btn btn-gold btn-sm" id="addProd">+ Add Product</button></div>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>SKU</th><th>Category</th><th>Stock</th><th>Cost</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
        ${DB.products.map(p=>`<tr>
          <td><strong>${p.name}</strong><br/><span class="muted" style="font-size:.72rem">${p.supplier}</span></td>
          <td>${p.sku}</td><td>${p.category}</td>
          <td><input type="number" value="${p.stock}" data-stock="${p.id}" style="width:70px;padding:.3rem;border-radius:6px;background:rgba(255,255,255,0.04);border:1px solid var(--line);color:var(--text)"/></td>
          <td>${fmt(p.cost)}</td><td>${fmt(p.price)}</td>
          <td>${p.stock===0?'<span class="badge badge-cancelled">Out</span>':p.stock<=p.lowAt?'<span class="badge badge-low">Low</span>':'<span class="badge badge-ok">OK</span>'}</td>
          <td><button class="btn btn-sm btn-ghost" data-del-prod="${p.id}">Delete</button></td>
        </tr>`).join('')}
        </tbody></table></div>
    </div>`;
  $$('[data-stock]').forEach(i=>i.onchange=e=>{const p=DB.products.find(x=>x.id===i.dataset.stock); p.stock=parseInt(e.target.value)||0; saveDB(); viewInventory(v);});
  $$('[data-del-prod]').forEach(b=>b.onclick=()=>{ if(confirm('Delete product?')){ DB.products=DB.products.filter(p=>p.id!==b.dataset.delProd); saveDB(); viewInventory(v); }});
  $('#addProd').onclick=()=>{
    const name=prompt('Product name'); if(!name) return;
    const price=parseFloat(prompt('Selling price',0))||0;
    const cost=parseFloat(prompt('Cost price',0))||0;
    const stock=parseInt(prompt('Initial stock',0))||0;
    DB.products.unshift({id:uid('p'),name,sku:'NEW-'+Date.now().toString(36).slice(-4).toUpperCase(),category:'Retail',stock,lowAt:5,cost,price,supplier:'—'});
    saveDB(); toast('Product added',name,'success'); viewInventory(v);
  };
}

/* ---------- SERVICES ---------- */
function viewServices(v){
  setTopTitle('Catalog','Services');
  v.innerHTML = `<div class="panel glass">
    <div class="spread"><h3>Services menu</h3><button class="btn btn-gold btn-sm" id="addSvc">+ Add Service</button></div>
    <div class="grid services-grid">
      ${DB.services.map(s=>`<div class="glass-card service-card">
        <div class="img" style="background-image:url('${s.img}')"></div>
        <div class="body">
          <h3>${s.name}</h3>
          <p class="desc">${s.desc}</p>
          <div class="meta"><span>${s.duration} min</span><span>${fmt(s.price)}</span></div>
          <div class="row-flex" style="justify-content:flex-end"><button class="btn btn-sm btn-ghost" data-del-svc="${s.id}">Delete</button></div>
        </div></div>`).join('')}
    </div></div>`;
  $$('[data-del-svc]').forEach(b=>b.onclick=()=>{ if(confirm('Delete service?')){ DB.services=DB.services.filter(s=>s.id!==b.dataset.delSvc); saveDB(); viewServices(v); }});
  $('#addSvc').onclick=()=>{
    const name=prompt('Service name'); if(!name) return;
    const price=parseFloat(prompt('Price',0))||0;
    const duration=parseInt(prompt('Duration (minutes)',60))||60;
    DB.services.unshift({id:uid('sv'),name,desc:'',duration,price,category:'Custom',img:'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=600'});
    saveDB(); viewServices(v);
  };
}

/* ---------- STYLISTS ---------- */
function viewStylists(v){
  setTopTitle('Team','Stylists');
  const stats = id => {
    const apts = DB.appointments.filter(a=>a.stylistId===id && a.status==='Completed');
    const rev = DB.invoices.filter(i=>{
      const a = DB.appointments.find(x=>x.id===i.appointmentId);
      return a && a.stylistId===id;
    }).reduce((s,i)=>s+i.total,0);
    return { count:apts.length, rev };
  };
  v.innerHTML = `<div class="panel glass">
    <div class="spread"><h3>Team roster</h3><button class="btn btn-gold btn-sm" id="addSt">+ Add Stylist</button></div>
    <div class="grid stylists-grid">
      ${DB.stylists.map(s=>{const st=stats(s.id);return `
        <div class="glass-card stylist-card">
          <div class="stylist-avatar" style="background-image:url('${s.photo}')"></div>
          <h3>${s.name}</h3>
          <div class="specialty">${s.specialty}</div>
          <div class="stars">${'★'.repeat(Math.round(s.rating))}</div>
          <div class="avail-row">${s.active?'<span class="avail-dot"></span>Active':'<span style="color:var(--muted)">Inactive</span>'}</div>
          <div style="margin-top:.7rem;font-size:.8rem;color:var(--muted)">${st.count} services · ${fmt(st.rev)} earned</div>
          <div class="row-flex" style="justify-content:center;margin-top:.7rem">
            <button class="btn btn-sm btn-outline" data-toggle-st="${s.id}">${s.active?'Set Leave':'Activate'}</button>
            <button class="btn btn-sm btn-ghost" data-del-st="${s.id}">Remove</button>
          </div>
        </div>`}).join('')}
    </div></div>`;
  $$('[data-toggle-st]').forEach(b=>b.onclick=()=>{const s=DB.stylists.find(x=>x.id===b.dataset.toggleSt); s.active=!s.active; saveDB(); viewStylists(v);});
  $$('[data-del-st]').forEach(b=>b.onclick=()=>{ if(confirm('Remove stylist?')){ DB.stylists=DB.stylists.filter(s=>s.id!==b.dataset.delSt); saveDB(); viewStylists(v); }});
  $('#addSt').onclick=()=>{
    const name=prompt('Stylist name'); if(!name) return;
    const specialty=prompt('Specialty','Stylist')||'Stylist';
    DB.stylists.unshift({id:uid('st'),name,specialty,rating:4.8,photo:'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=400',active:true,services:DB.services.map(s=>s.id)});
    saveDB(); viewStylists(v);
  };
}

/* ---------- CUSTOMERS ---------- */
function viewCustomers(v){
  setTopTitle('CRM','Customers');
  const repeat = DB.customers.filter(c=>(c.visits||0)>1).length;
  v.innerHTML = `
    <div class="kpi-grid">
      ${kpi('Total customers', DB.customers.length)}
      ${kpi('Repeat guests', repeat)}
      ${kpi('Lifetime revenue', fmt(DB.customers.reduce((s,c)=>s+(c.spent||0),0)))}
      ${kpi('Loyalty points issued', DB.customers.reduce((s,c)=>s+(c.loyalty||0),0))}
    </div>
    <div class="panel glass">
      <h3>Customer directory</h3>
      ${DB.customers.length?`<div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Contact</th><th>Visits</th><th>Spent</th><th>Loyalty</th><th>Preferred Artist</th></tr></thead>
        <tbody>${DB.customers.map(c=>{
          const apts=DB.appointments.filter(a=>a.customerId===c.id);
          const pref = apts.length?apts.reduce((m,a)=>{m[a.stylistName]=(m[a.stylistName]||0)+1;return m;},{}):{};
          const prefName = Object.entries(pref).sort((a,b)=>b[1]-a[1])[0]?.[0]||'—';
          return `<tr>
            <td><strong>${c.name}</strong></td>
            <td>${c.email}<br/><span class="muted" style="font-size:.72rem">${c.phone}</span></td>
            <td>${c.visits||0} ${c.visits>1?'<span class="badge badge-completed">Repeat</span>':''}</td>
            <td>${fmt(c.spent||0)}</td>
            <td>${c.loyalty||0} pts</td>
            <td>${prefName}</td>
          </tr>`;
        }).join('')}</tbody></table></div>`:'<div class="empty">No customers yet. Bookings will populate this list.</div>'}
    </div>`;
}

/* ---------- REPORTS ---------- */
function viewReports(v){
  setTopTitle('Insights','Reports & Analytics');
  const today=todayISO();
  const week = DB.invoices.filter(i=>{const d=new Date(i.date);return (Date.now()-d.getTime())<7*86400000;});
  const month = DB.invoices.filter(i=>{const d=new Date(i.date);return (Date.now()-d.getTime())<30*86400000;});
  const dayRev = DB.invoices.filter(i=>i.date===today).reduce((s,i)=>s+i.total,0);
  const weekRev = week.reduce((s,i)=>s+i.total,0);
  const monthRev = month.reduce((s,i)=>s+i.total,0);
  // best selling services
  const sc={}; DB.invoices.forEach(i=>i.items.forEach(it=>{ if(it.kind==='services'){ sc[it.name]=(sc[it.name]||0)+it.qty; }}));
  const topSvc = Object.entries(sc).sort((a,b)=>b[1]-a[1]).slice(0,5);
  // top stylists
  const ss={}; DB.invoices.forEach(i=>{const a=DB.appointments.find(x=>x.id===i.appointmentId); if(a){ ss[a.stylistName]=(ss[a.stylistName]||0)+i.total; }});
  const topSt = Object.entries(ss).sort((a,b)=>b[1]-a[1]).slice(0,5);
  // product sales
  const ps={}; DB.invoices.forEach(i=>i.items.forEach(it=>{ if(it.kind==='products'){ ps[it.name]=(ps[it.name]||0)+it.qty; }}));
  const topProd = Object.entries(ps).sort((a,b)=>b[1]-a[1]).slice(0,5);

  v.innerHTML = `
    <div class="kpi-grid">
      ${kpi('Today', fmt(dayRev))}
      ${kpi('Last 7 days', fmt(weekRev))}
      ${kpi('Last 30 days', fmt(monthRev))}
      ${kpi('Avg ticket', fmt(DB.invoices.length?monthRev/Math.max(1,month.length):0))}
    </div>
    <div class="panel-grid">
      <div class="panel glass">
        <div class="spread"><h3>Revenue · last 7 days</h3><button class="btn btn-outline btn-sm" id="exportCSV">Export CSV</button></div>
        ${revenueChart()}
      </div>
      <div class="panel glass">
        <h3>Top services</h3>
        ${topSvc.length?topSvc.map(([n,c])=>`<div class="feed-item"><div class="dot"></div><div><div>${n}</div><div class="meta">${c} sold</div></div></div>`).join(''):'<div class="empty">No sales yet.</div>'}
      </div>
    </div>
    <div class="panel-grid" style="margin-top:1.2rem">
      <div class="panel glass">
        <h3>Top performing artists</h3>
        ${topSt.length?topSt.map(([n,v])=>`<div class="feed-item"><div class="dot"></div><div><div>${n}</div><div class="meta">${fmt(v)} generated</div></div></div>`).join(''):'<div class="empty">No data yet.</div>'}
      </div>
      <div class="panel glass">
        <h3>Best-selling products</h3>
        ${topProd.length?topProd.map(([n,c])=>`<div class="feed-item"><div class="dot"></div><div><div>${n}</div><div class="meta">${c} units</div></div></div>`).join(''):'<div class="empty">No retail sales yet.</div>'}
      </div>
    </div>`;
  $('#exportCSV').onclick=()=>{
    const rows=[['Invoice ID','Date','Customer','Method','Subtotal','Discount','Tax','Total']];
    DB.invoices.forEach(i=>rows.push([i.id,i.date,i.customer.name,i.method,i.sub,i.discount,i.tax,i.total]));
    const csv=rows.map(r=>r.map(c=>`"${c}"`).join(',')).join('\n');
    const b=new Blob([csv],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='revenue.csv'; a.click();
    toast('CSV exported','revenue.csv','success');
  };
}

/* ---------- SETTINGS ---------- */
function viewSettings(v){
  setTopTitle('Configure','Settings');
  const s=DB.settings;
  v.innerHTML = `<div class="panel glass" style="max-width:680px">
    <h3>Salon configuration</h3>
    <form id="setForm" class="form" style="margin-top:1rem">
      <label>Salon name<input name="salonName" value="${s.salonName}"/></label>
      <div class="row">
        <label>Currency symbol<input name="currency" value="${s.currency}"/></label>
        <label>Tax / GST (%)<input name="taxRate" type="number" step="0.01" value="${s.taxRate}"/></label>
      </div>
      <label>Operating hours<input name="timings" value="${s.timings}"/></label>
      <label>WhatsApp number (E.164 no +)<input name="whatsapp" value="${s.whatsapp}"/></label>
      <hr style="border-color:var(--line);margin:.5rem 0"/>
      <div class="row">
        <label>Admin username<input name="adminUser" value="${s.adminUser}"/></label>
        <label>Admin password<input name="adminPass" value="${s.adminPass}"/></label>
      </div>
      <button class="btn btn-gold" type="submit">Save settings</button>
      <button type="button" class="btn btn-danger" id="resetData">Reset all data</button>
    </form>
  </div>`;
  $('#setForm').onsubmit=e=>{
    e.preventDefault();
    const fd=Object.fromEntries(new FormData(e.target).entries());
    fd.taxRate=parseFloat(fd.taxRate)||0;
    DB.settings=Object.assign(DB.settings,fd); saveDB();
    toast('Settings saved','','success');
  };
  $('#resetData').onclick=()=>{
    if(confirm('Wipe ALL data and restore defaults?')){ localStorage.removeItem(DB_KEY); DB=loadDB(); toast('Data reset','','warn'); renderAdminView(); }
  };
}

/* =========================== BOOT =========================== */
render('site');

// Demo seed: occasional booking toast for "live" feel
setTimeout(()=>{ if(currentView==='dashboard' && isLoggedIn()) toast('New booking received','Aria K. · Signature Haircut','success'); }, 4000);
