import { firebaseConfig } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';
import { getFirestore, collection, addDoc, getDocs, getDoc, deleteDoc, doc, query, orderBy, serverTimestamp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { setupPortfolioAdmin } from './portfolio-admin.js?v=direct-image-input-v1';
import { setupAdvancedSettings } from './advanced-settings.js?v=profile-settings-v4';
import { setupServiceAdmin } from './service-admin.js?v=direct-image-input-v1';
function startOceanScene(){
  const canvas=document.getElementById('auth-ocean');
  if(!canvas)return;
  const ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});
  if(!ctx)return;
  let width=0,height=0,scale=1,lastFrame=0,raf=0;
  const resize=()=>{
    const rect=canvas.getBoundingClientRect();
    width=Math.max(1,rect.width);height=Math.max(1,rect.height);
    scale=Math.min(window.devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
  };
  const curve=(base,amplitude,x,phase,frequency)=>base+amplitude*(Math.sin(x/width*frequency*2*Math.PI+phase)+.32*Math.sin(x/width*frequency*4*Math.PI-phase*.74));
  const draw=(now)=>{
    if(document.hidden||!document.body.classList.contains('auth-screen')){raf=0;return}
    if(now-lastFrame<30){raf=requestAnimationFrame(draw);return}
    lastFrame=now;
    const t=now*.00022,horizon=height*.39,shore=height*.785;
    const sky=ctx.createLinearGradient(0,0,0,height*.43);
    sky.addColorStop(0,'#cddfdc');sky.addColorStop(.65,'#e6eeea');sky.addColorStop(1,'#f7e9ce');
    ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    const glow=ctx.createRadialGradient(width*.76,horizon*.8,2,width*.76,horizon*.8,height*.5);
    glow.addColorStop(0,'rgba(255,245,213,.62)');glow.addColorStop(.35,'rgba(255,235,197,.22)');glow.addColorStop(1,'rgba(255,235,197,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,width,height*.72);
    const sun=ctx.createRadialGradient(width*.76,horizon*.87,1,width*.76,horizon*.87,Math.min(width,height)*.075);
    sun.addColorStop(0,'rgba(255,249,228,.75)');sun.addColorStop(.25,'rgba(255,242,216,.44)');sun.addColorStop(1,'rgba(255,237,206,0)');
    ctx.fillStyle=sun;ctx.fillRect(0,0,width,height*.52);
    ctx.strokeStyle='rgba(255,255,244,.72)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,horizon);ctx.lineTo(width,horizon);ctx.stroke();
    const sea=ctx.createLinearGradient(0,horizon,0,shore+height*.08);
    sea.addColorStop(0,'#4d8991');sea.addColorStop(.22,'#397e88');sea.addColorStop(.55,'#2b7b84');sea.addColorStop(.82,'#368d91');sea.addColorStop(1,'#86bcb0');
    ctx.fillStyle=sea;ctx.fillRect(0,horizon,width,height);
    for(let row=0;row<34;row++){
      const depth=row/34,y=horizon+depth*(shore-horizon),lineCount=5+Math.round(depth*8);
      ctx.lineWidth=.55+depth*.65;ctx.strokeStyle=`rgba(238,250,238,${.07+depth*.12})`;
      for(let j=0;j<lineCount;j++){
        const x=((j*83+row*47+now*.012*(.3+depth))%(width+160))-80;
        const len=18+((row*29+j*41)%72)*(1+depth*.35);
        ctx.beginPath();ctx.moveTo(x,y+Math.sin(x*.014+t*2+row)*2);
        ctx.quadraticCurveTo(x+len*.45,y-1.5-depth*2,x+len,y+Math.sin((x+len)*.013+t*2.4+row)*2);ctx.stroke();
      }
    }
    const wave=(base,amp,phase,depth,fill)=>{
      ctx.beginPath();ctx.moveTo(0,base+height*.12);
      for(let x=0;x<=width+6;x+=6)ctx.lineTo(x,curve(base,amp,x,phase,depth));
      ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();ctx.fillStyle=fill;ctx.fill();
    };
    wave(height*.57,height*.018,t*1.1,1.35,'rgba(91,177,173,.16)');
    wave(height*.665,height*.016,-t*.92,1.75,'rgba(128,205,192,.18)');
    wave(height*.715,height*.012,t*1.6,2.15,'rgba(193,231,212,.27)');
    const shoreLine=(x,phase,offset=0)=>shore+offset+height*.014*Math.sin(x/width*2.5*Math.PI+phase)+height*.005*Math.sin(x/width*6*Math.PI-phase*.8);
    ctx.beginPath();ctx.moveTo(0,shoreLine(0,t)-height*.02);
    for(let x=0;x<=width+6;x+=4)ctx.lineTo(x,shoreLine(x,t));
    ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.closePath();
    const sand=ctx.createLinearGradient(0,shore-height*.02,0,height);
    sand.addColorStop(0,'#668e83');sand.addColorStop(.16,'#a9aa8e');sand.addColorStop(.46,'#c9c0a4');sand.addColorStop(1,'#e1d5bd');
    ctx.fillStyle=sand;ctx.fill();
    const wash=(offset,alpha)=>{
      ctx.beginPath();ctx.moveTo(0,shoreLine(0,t+offset,offset*height*.012));
      for(let x=0;x<=width+6;x+=4)ctx.lineTo(x,shoreLine(x,t+offset,offset*height*.012));
      ctx.lineTo(width,shore+height*.10);ctx.lineTo(0,shore+height*.10);ctx.closePath();
      const water=ctx.createLinearGradient(0,shore-height*.02,0,shore+height*.11);
      water.addColorStop(0,`rgba(90,185,169,${alpha})`);water.addColorStop(.45,`rgba(166,211,190,${alpha*.68})`);water.addColorStop(1,'rgba(213,219,191,0)');
      ctx.fillStyle=water;ctx.fill();
    };
    wash(Math.sin(t*1.25)*2.4,.38);
    const foam=(offset,phase,alpha,widthPx)=>{
      ctx.beginPath();ctx.moveTo(0,shoreLine(0,phase,offset));
      for(let x=0;x<=width+4;x+=4)ctx.lineTo(x,shoreLine(x,phase,offset));
      ctx.strokeStyle=`rgba(255,255,241,${alpha})`;ctx.lineWidth=widthPx;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor='rgba(229,255,247,.8)';ctx.shadowBlur=widthPx*2.2;ctx.stroke();ctx.shadowBlur=0;
    };
    foam(-height*.016,t*.9,.44,5);foam(-height*.008,-t*1.1,.78,2.4);foam(height*.006,t*1.5,.52,1.3);
    const foamDrift=(now*.02)%34;
    for(let x=-38;x<width+38;x+=34){
      const seed=Math.sin(x*1.73+Math.floor(now/100)*.5);
      if(seed<-.54)continue;
      const start=x+foamDrift,y=shoreLine(start,t*.95,-height*.009)+seed*height*.004;
      ctx.beginPath();ctx.moveTo(start,y);ctx.quadraticCurveTo(start+7,y-2-seed*3,start+15+Math.abs(seed)*14,shoreLine(start+18,t*.95,-height*.009));
      ctx.strokeStyle=`rgba(255,255,247,${.22+Math.max(0,seed)*.42})`;ctx.lineWidth=.7+Math.max(0,seed)*1.6;ctx.lineCap='round';ctx.stroke();
    }
    for(let i=0;i<width/15;i++){
      const x=(i*15+Math.sin(i*4.3)*7+((now*.012)%15));
      const edge=shoreLine(x,t*.95,-height*.009);
      const seed=Math.sin(i*127.1+Math.floor(now/120)*.7);
      if(seed>.2){const r=1.2+(seed+1)*1.8;ctx.beginPath();ctx.ellipse(x,edge+seed*height*.017,r*1.7,r*.72,seed*.6,0,Math.PI*2);ctx.fillStyle=`rgba(255,255,245,${.16+(seed-.2)*.34})`;ctx.fill()}
    }
    ctx.globalAlpha=.18;
    for(let i=0;i<70;i++){
      const x=(i*73.7+Math.sin(i*9.1)*18)%width;
      const y=shore+height*.04+((i*47.3)%(height*.22));
      const grain=.45+(i%4)*.23;ctx.fillStyle=i%3?'#f9f3e3':'#5c867c';ctx.fillRect(x,y,grain,grain);
    }
    ctx.globalAlpha=1;
    raf=requestAnimationFrame(draw);
  };
  resize();window.addEventListener('resize',resize,{passive:true});
  const resume=()=>{if(!document.hidden&&document.body.classList.contains('auth-screen')&&!raf)raf=requestAnimationFrame(draw)};
  document.addEventListener('visibilitychange',resume);
  new MutationObserver(resume).observe(document.body,{attributes:true,attributeFilter:['class']});
  raf=requestAnimationFrame(draw);
}
startOceanScene();
const bn={backSite:'ওয়েবসাইট',adminTitle:'অ্যাডমিন ড্যাশবোর্ড',adminSubtitle:'পোর্টফোলিও, নোটিশ ও ওয়েবসাইট সেটিংস এক জায়গা থেকে পরিচালনা করুন।',setupTitle:'Firebase সংযোগ এখনো প্রস্তুত নয়',setupText:'README-এর নির্দেশনা অনুসরণ করে Firebase config তৈরি করুন, Authentication চালু করুন এবং admin UID অনুমোদন করুন। সেটআপ শেষ হলে এই পেজে লগইন ও Firestore ব্যবস্থাপনা চালু হবে।',signIn:'অ্যাডমিন লগইন',signInButton:'লগইন',noticeHeading:'নোটিশ পরিচালনা',logout:'লগআউট',addNotice:'নতুন নোটিশ',banglaText:'বাংলা লেখা',englishText:'English text',priority:'অগ্রাধিকার',expiry:'মেয়াদ শেষ (ঐচ্ছিক)',published:'প্রকাশিত',publishNotice:'নোটিশ প্রকাশ করুন'};
const el=id=>document.getElementById(id);const menuToggle=el('admin-menu-toggle');menuToggle?.addEventListener('click',()=>{const opened=document.body.classList.toggle('sidebar-open');menuToggle.setAttribute('aria-expanded',String(opened))});document.addEventListener('click',event=>{if(document.body.classList.contains('sidebar-open')&&!event.target.closest('.admin-sidebar,.admin-menu-toggle')){document.body.classList.remove('sidebar-open');menuToggle?.setAttribute('aria-expanded','false')}});document.querySelectorAll('.admin-nav a[href^="#"]').forEach(link=>link.addEventListener('click',()=>{document.querySelectorAll('.admin-nav a').forEach(item=>item.classList.remove('active'));link.classList.add('active');document.body.classList.remove('sidebar-open');menuToggle?.setAttribute('aria-expanded','false');if(link.hash==='#footer-settings'){const group=el('footer-settings');if(group)group.open=true}}));function toast(s){const t=el('toast');t.textContent=s;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2400)}function validConfig(){return firebaseConfig.apiKey&&!firebaseConfig.apiKey.startsWith('YOUR_')&&firebaseConfig.projectId&&!firebaseConfig.projectId.startsWith('YOUR_')}
const ADMIN_EMAIL='abd2238551@gmail.com';document.body.classList.add('auth-screen');let auth,db;if(validConfig()){try{const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);el('connection-status').textContent=`Connected · ${firebaseConfig.projectId}`;el('setup-notice').hidden=true;el('auth-panel').hidden=false}catch(e){el('setup-notice').hidden=false;el('setup-notice').querySelector('p').textContent=`Firebase initialization failed: ${e.message}`}}
if(auth){onAuthStateChanged(auth,async user=>{if(!user){document.body.classList.add('auth-screen');el('dashboard').hidden=true;el('auth-panel').hidden=false;return}try{if((user.email||'').trim().toLowerCase()!==ADMIN_EMAIL){await signOut(auth);throw new Error('এই Gmail ঠিকানাটি Admin প্রবেশের জন্য অনুমোদিত নয়।')}const adminSnap=await getDoc(doc(db,'admins',user.uid));if(!adminSnap.exists()){await signOut(auth);throw new Error('এই অ্যাকাউন্টটি Admin হিসেবে অনুমোদিত নয়।')}document.body.classList.remove('auth-screen');el('auth-panel').hidden=true;el('dashboard').hidden=false;await loadNotices();await Promise.all([setupPortfolioAdmin(db),setupAdvancedSettings(db,toast),setupServiceAdmin(db,toast)])}catch(e){document.body.classList.add('auth-screen');el('dashboard').hidden=true;el('auth-panel').hidden=false;el('auth-error').textContent=e.message}});el('login-form').onsubmit=async e=>{e.preventDefault();el('auth-error').textContent='';if(el('email').value.trim().toLowerCase()!==ADMIN_EMAIL){el('auth-error').textContent='এই Gmail ঠিকানাটি Admin প্রবেশের জন্য অনুমোদিত নয়।';return}try{await signInWithEmailAndPassword(auth,ADMIN_EMAIL,el('password').value)}catch(err){el('auth-error').textContent='Gmail বা password সঠিক হয়নি। আবার চেষ্টা করুন।'}};el('logout').onclick=()=>signOut(auth);el('notice-form').onsubmit=async e=>{e.preventDefault();try{await addDoc(collection(db,'notices'),{bn:el('notice-bn').value.trim(),en:el('notice-en').value.trim(),priority:el('notice-priority').value,expiresAt:el('notice-expiry').value||null,published:el('notice-published').checked,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});e.target.reset();el('notice-published').checked=true;toast('Notice saved');await loadNotices()}catch(err){toast(`Could not save notice: ${err.message}`)}}}
async function loadNotices(){const root=el('notice-list');try{const snap=await getDocs(query(collection(db,'notices'),orderBy('createdAt','desc')));el('notice-count').textContent=String(snap.size);root.innerHTML=snap.empty?'<div class="empty-notices">No notices yet.</div>':snap.docs.map(d=>{const n=d.data();return `<article class="notice-item"><div class="notice-actions"><button class="delete" data-delete="${d.id}">Delete</button></div><small>${n.published?'Published':'Draft'} · ${n.priority||'normal'} ${n.expiresAt?'· expires '+n.expiresAt:''}</small><p>${escapeHtml(n.bn||'')}</p><p class="notice-en">${escapeHtml(n.en||'')}</p></article>`}).join('');root.querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this notice?'))return;try{await deleteDoc(doc(db,'notices',b.dataset.delete));await loadNotices()}catch(e){toast(e.message)}})}catch(e){root.innerHTML=`<p class="error-text">Could not load notices: ${escapeHtml(e.message)}</p>`}}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}

const keepAdminViewportAtLeft=()=>{if(window.scrollX!==0)window.scrollTo(0,window.scrollY)};
window.addEventListener('resize',()=>requestAnimationFrame(keepAdminViewportAtLeft),{passive:true});
window.visualViewport?.addEventListener('resize',()=>requestAnimationFrame(keepAdminViewportAtLeft),{passive:true});
