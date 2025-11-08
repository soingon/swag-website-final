
// Theme handling: reads site theme from store or localStorage, applies class to body
function applyTheme(theme){
  if(!theme) theme = localStorage.getItem('swag_theme') || (window.__SITE_DATA && window.__SITE_DATA.theme) || 'light';
  document.body.classList.toggle('dark', theme === 'dark');
  // update toggle icon if present
  const tbtn = document.getElementById('themeToggle'); if(tbtn) tbtn.textContent = theme === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('swag_theme', theme);
}
function saveThemeServer(theme){
  // try to save to server site config
  fetch('/api/site',{method:'POST',headers:{'Content-Type':'application/json','x-admin-pw':localStorage.getItem('swag_admin_pw')||''},body:JSON.stringify({theme})})
  .catch(()=>{});
}
document.addEventListener('DOMContentLoaded', ()=>{
  // initial apply (site data may be loaded later)
  applyTheme();
  const tbtn = document.getElementById('themeToggle');
  if(tbtn){ tbtn.addEventListener('click', ()=>{
    const now = document.body.classList.contains('dark') ? 'light' : 'dark'; applyTheme(now); saveThemeServer(now);
  }); }
});

// App: renders products and about; banner settings support (height, video, 3D toggle)
const LS_KEY = 'swag_site_data_v2';
const CART_KEY = 'swag_cart_v1';

const defaultData = {
  about: "<h2>Our mission</h2><p>At <strong>swag.</strong> we design modern electronics...</p>",
  products: [],
  banner: {image:'swaglogo.jpg', text:'Official site — free shipping', height_vh:40, enable3D:true, type:'image', video:'', headline:'swag. Studio — Designed to delight', subheadline:'A family of thoughtfully built electronics', cta_text:'Shop Products', cta_link:'#products'}
};

function loadData(){ try{ const r = localStorage.getItem(LS_KEY); return r?JSON.parse(r):defaultData; }catch(e){return defaultData;} }
function saveData(d){ localStorage.setItem(LS_KEY, JSON.stringify(d)); }
function addToCart(pid){ const cart = JSON.parse(localStorage.getItem(CART_KEY)||'[]'); cart.push(pid); localStorage.setItem(CART_KEY, JSON.stringify(cart)); alert('Added to cart'); }

function renderProducts(){ const data = loadData(); const grid = document.getElementById('productGrid'); if(!grid) return; grid.innerHTML=''; data.products.forEach(p=>{ const div=document.createElement('div'); div.className='card'; div.innerHTML = `<img src="${p.img}" alt="${p.name}"/><div><h3>${p.name}</h3><p>${p.short}</p></div><div style="font-weight:800">${p.price>0?('$'+p.price):'—'}</div>`; grid.appendChild(div); }); }

function renderAbout(){ const data = loadData(); const aboutEl = document.getElementById('aboutCard'); if(aboutEl) aboutEl.innerHTML = data.about || ''; }

function applyBanner(){ const data = loadData(); const b = data.banner || {}; const top = document.getElementById('top-banner'); if(!top) return; // height
 if(b.height_vh) top.style.height = b.height_vh + 'vh'; // background
 if(b.type === 'video' && b.video){ const v = document.getElementById('bannerVideo'); v.src = b.video; v.style.display = 'block'; top.style.backgroundImage = 'none'; } else { const v = document.getElementById('bannerVideo'); try{ v.pause(); }catch(e){} v.style.display = 'none'; top.style.backgroundImage = `url('${b.image}')`; }
// headline & cta
 const headlineEl = document.getElementById('bannerHeadline'); if(headlineEl) headlineEl.innerText = b.headline || '';
 const subEl = document.getElementById('bannerSub'); if(subEl) subEl.innerText = b.subheadline || '';
 const cta = document.getElementById('bannerCta'); if(cta){ cta.innerText = b.cta_text || 'Shop Products'; cta.href = b.cta_link || '#products'; }
// 3D toggle: if disabled, stop three.js animation and hide canvas
 if(!b.enable3D){ const canvas = document.getElementById('heroCanvas'); if(canvas) canvas.style.display = 'none'; } else { const canvas = document.getElementById('heroCanvas'); if(canvas) canvas.style.display = 'block'; initThree(); }
}

function initReveal(){ const els=document.querySelectorAll('.reveal'); const obs=new IntersectionObserver((entries)=>{entries.forEach(en=>{ if(en.isIntersecting){ en.target.classList.add('visible'); obs.unobserve(en.target);} }); },{threshold:0.12}); els.forEach(el=>obs.observe(el)); }

// Three.js hero (init will be called only if enabled)
let threeInitialized=false;
function initThree(){ if(threeInitialized) return; threeInitialized=true;
 try{ const canvas = document.getElementById('heroCanvas'); if(!canvas) return; const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true}); renderer.setPixelRatio(window.devicePixelRatio); const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(40, canvas.clientWidth/canvas.clientHeight, 0.1, 1000); camera.position.z = 3.2; const light = new THREE.DirectionalLight(0xffffff, 1); light.position.set(5,5,5); scene.add(light); const geo = new THREE.TorusKnotGeometry(0.6,0.18,128,32); const mat = new THREE.MeshStandardMaterial({color:0x111111, metalness:0.6, roughness:0.3}); const mesh = new THREE.Mesh(geo, mat); scene.add(mesh); function onResize(){ const w = canvas.clientWidth; const h = canvas.clientHeight; renderer.setSize(w,h,false); camera.aspect = w/h; camera.updateProjectionMatrix(); } onResize(); window.addEventListener('resize', onResize); let t=0; function anim(){ t += 0.01; mesh.rotation.x = 0.3*t; mesh.rotation.y = 0.6*t; mesh.position.y = Math.sin(t)*0.08; renderer.render(scene,camera); requestAnimationFrame(anim); } anim(); }catch(e){ console.warn('three init failed', e); } }

// initialize: try server then fallback
fetch('/api/products').then(r=>r.json()).then(ps=>{ if(Array.isArray(ps) && ps.length){ const d = loadData(); d.products = ps.map(p=>({id:p.id,name:p.name,price:p.price,img:p.img||'swaglogo.jpg',short:p.description||'',long:p.description||''})); saveData(d); renderProducts(); renderAbout(); applyBanner(); initReveal(); }}).catch(()=>{ renderProducts(); renderAbout(); applyBanner(); initReveal(); });

document.addEventListener('DOMContentLoaded', ()=>{ const shop = document.getElementById('shopBtn'); if(shop) shop.addEventListener('click', ()=>{document.getElementById('products').scrollIntoView({behavior:'smooth'});}); });