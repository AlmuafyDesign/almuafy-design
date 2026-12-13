let installPrompt=null;
const installButton=document.querySelector('#install-app');
const bn=()=>document.documentElement.lang!=='en';
function updateInstallLabel(){if(installButton)installButton.textContent=bn()?'অ্যাপ ইনস্টল':'Install app'}
updateInstallLabel();
if(installButton)installButton.hidden=false;
new MutationObserver(updateInstallLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js',{scope:'/'}).catch(error=>console.warn('App install support could not start.',error)));
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;if(installButton)installButton.hidden=false});
window.addEventListener('appinstalled',()=>{installPrompt=null;if(installButton)installButton.hidden=true;const toast=document.querySelector('#toast');if(toast){toast.textContent=bn()?'Almuafy Design ইনস্টল হয়েছে':'Almuafy Design is installed';toast.classList.add('show');setTimeout(()=>toast.classList.remove('show'),2600)}});
installButton?.addEventListener('click',async()=>{if(installPrompt){installPrompt.prompt();const choice=await installPrompt.userChoice;if(choice.outcome==='accepted')installButton.hidden=true;installPrompt=null;return}const message=bn()?'Android/OPPO: Chrome-এ সাইটটি খুলে ⋮ মেনু থেকে “Install app” বা “Add to Home screen” চাপুন। iPhone: Safari-এর Share → Add to Home Screen ব্যবহার করুন।':'Android/OPPO: Open this site in Chrome, then use ⋮ → “Install app” or “Add to Home screen”. iPhone: Safari Share → Add to Home Screen.';window.alert(message)});
