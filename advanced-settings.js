import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const DEFAULTS = {siteNameBn:"আলমুয়াফি ডিজাইন",siteNameEn:"Almuafy Design",descriptionBn:"আব্দুল্লাহ আল মুয়াফির গ্রাফিক ডিজাইন, ব্র্যান্ড পরিচিতি ও প্রিন্ট ডিজাইনের পোর্টফোলিও।",descriptionEn:"Graphic design, brand identity, and print design by Abdullah Almuafy.",contactUrl:"https://github.com/AlmuafyDesign",designerNameBn:"আব্দুল্লাহ আল মুয়াফি",designerNameEn:"Abdullah Almuafy",roleBn:"গ্রাফিক ডিজাইনার",roleEn:"Graphic Designer",headlineBn:"আপনার ব্র্যান্ডকে দিই | স্বতন্ত্র পরিচয়",headlineEn:"Thoughtful design for | distinctive brands",sloganBn:"আপনার ভাবনাকে করি দৃশ্যমান",sloganEn:"Your vision, thoughtfully designed",introBn:"ভাবনা থেকে দৃশ্যমান পরিচয়—আপনার ব্যবসার জন্য যত্নে তৈরি গ্রাফিক ও ব্র্যান্ড ডিজাইন।",introEn:"From early idea to a distinctive identity—thoughtful graphic and brand design for your business.",aboutBn:"আমি আব্দুল্লাহ আল মুয়াফি, একজন গ্রাফিক ডিজাইনার। আপনার ব্যবসার ভাবনাকে পরিষ্কার, স্মরণীয় ও ব্যবহারযোগ্য ভিজ্যুয়াল পরিচয়ে রূপ দিতে কাজ করি।",aboutEn:"I’m Abdullah Almuafy, a graphic designer. I turn business ideas into clear, memorable visual identities designed to work in the real world.",profileImageUrl:"",email:"abdullahalmuafy@gmail.com",phone:"01406-107008",whatsapp:"",socialInstagram:"",socialFacebook:"",socialBehance:"",socialLinkedIn:"",primaryColor:"#075783",accentColor:"#f29420",showPortfolio:true,showAbout:true,showContact:true,showNotices:true,maintenanceMode:false,maintenanceMessageBn:"আমরা শিগগিরই ফিরে আসছি।",maintenanceMessageEn:"We will be back shortly.",defaultLanguage:"bn",defaultTheme:"light",footerTextBn:"সৃজনশীল ডিজাইন ও ব্র্যান্ড পরিচিতি—যত্নে গড়া একটি উদ্যোগ।",footerTextEn:"Creative design and brand identity, crafted with care.",footerContactLabelBn:"ইমেইল পাঠান ↗",footerContactLabelEn:"Send an email ↗",footerContactUrl:"https://github.com/AlmuafyDesign",footerLocationBn:"নিশ্চিন্তপুর, গুনিয়াউক, নাসিরনগর, ব্রাহ্মণবাড়িয়া",footerLocationEn:"Nishchintapur, Guniak, Nasirnagar, Brahmanbaria",footerRightsBn:"সর্বস্বত্ব সংরক্ষিত।",footerRightsEn:"All rights reserved."};
const $ = (selector) => document.querySelector(selector);
function normalizeLegacyCopy(settings){const clean=value=>{if(typeof value!=="string")return value;return value.replace(/একজন\s+স্বাধীন\s+গ্রাফিক ডিজাইনার/g,"একজন গ্রাফিক ডিজাইনার").replace(/স্বাধীন গ্রাফিক ডিজাইনার/g,"গ্রাফিক ডিজাইনার").replace(/স্বাধীন\s+গ্রাফিক ডিজাইন(ার)?/g,"গ্রাফিক ডিজাইনার").replace(/একটি স্বাধীন উদ্যোগ/g,"যত্নে গড়া একটি উদ্যোগ").replace(/স্বাধীন উদ্যোগ/g,"সৃজনশীল উদ্যোগ").replace(/(^|[^\u0980-\u09FF])স্বাধীন(?=$|[^\u0980-\u09FF])/g,"$1").replace(/an independent graphic designer/gi,"a graphic designer").replace(/independent graphic designer/gi,"graphic designer").replace(/built independently/gi,"crafted with care").replace(/\bindependent\b/gi,"").replace(/[ \t]{2,}/g," ").trim()};return Object.fromEntries(Object.entries(settings).map(([key,value])=>[key,clean(value)]))}
export async function setupAdvancedSettings(database, toast) {
  const form = $("#advanced-settings-form");
  const status = $("#settings-status");
  const ref = doc(database, "siteSettings", "public");
  try {
    const snapshot = await getDoc(ref);
    const settings = normalizeLegacyCopy(snapshot.exists() ? {...DEFAULTS, ...snapshot.data()} : DEFAULTS);
    const dashboardName = document.querySelector("#dashboard-admin-name");
    if (dashboardName) dashboardName.textContent = settings.designerNameBn || DEFAULTS.designerNameBn;
    form.querySelectorAll("[data-setting]").forEach((input) => { const value = settings[input.dataset.setting]; if (input.type === "checkbox") input.checked = Boolean(value); else if (value !== undefined && value !== null) input.value = value; });
    form.querySelectorAll("[data-setting]").forEach((input) => { if (input.dataset.setting === "footerContactUrl" && !input.value) input.value = settings.contactUrl || ""; });
    status.textContent = snapshot.exists() ? "সর্বশেষ সংরক্ষিত সেটিংস লোড হয়েছে।" : "ডিফল্ট সেটিংস প্রস্তুত; পরিবর্তন করে সংরক্ষণ করুন।";
  } catch (error) { status.textContent = "সেটিংস লোড করা যায়নি: " + error.message; }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true; status.textContent = "সংরক্ষণ হচ্ছে…";
    const settings = {...DEFAULTS};
    form.querySelectorAll("[data-setting]").forEach((input) => { settings[input.dataset.setting] = input.type === "checkbox" ? input.checked : input.value.trim(); });
    settings.contactUrl = settings.contactUrl || settings.footerContactUrl || "";
    settings.footerContactUrl = settings.footerContactUrl || settings.contactUrl || "";
    Object.assign(settings, normalizeLegacyCopy(settings));
    try { const urls=["contactUrl","footerContactUrl","profileImageUrl","socialInstagram","socialFacebook","socialBehance","socialLinkedIn"];for(const key of urls){const value=settings[key];if(!value)continue;let url;try{url=new URL(value)}catch{throw new Error(key+" URL সঠিক নয়।")}if(url.protocol!=="https:")throw new Error(key+" URL অবশ্যই HTTPS হতে হবে.")} await setDoc(ref, {...settings, updatedAt: serverTimestamp()}); status.textContent = "সেটিংস সংরক্ষিত। পাবলিক সাইটে পরিবর্তন প্রয়োগ হতে কিছুক্ষণ লাগতে পারে."; toast("ওয়েবসাইট সেটিংস সংরক্ষণ হয়েছে"); }
    catch (error) { status.textContent = "সংরক্ষণ ব্যর্থ: " + error.message; }
    finally { button.disabled = false; }
  });
}
