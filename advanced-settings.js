import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
const DEFAULTS = {siteNameBn:"আলমুয়াফি ডিজাইন",siteNameEn:"Almuafy Design",descriptionBn:"সৃজনশীল ডিজাইন, ডিজিটাল টুলস ও রিসোর্সের বাংলা প্ল্যাটফর্ম।",descriptionEn:"Creative design, digital tools and resources in one place.",contactUrl:"https://github.com/AlmuafyDesign",primaryColor:"#075783",accentColor:"#f29420",showPortfolio:true,showTools:true,showAbout:true,showContact:true,showNotices:true,maintenanceMode:false,maintenanceMessageBn:"আমরা শিগগিরই ফিরে আসছি।",maintenanceMessageEn:"We will be back shortly.",defaultLanguage:"bn",defaultTheme:"light",footerTextBn:"সৃজনশীল ডিজাইন এবং প্রয়োজনীয় ডিজিটাল টুলস—একটি স্বাধীন উদ্যোগ।",footerTextEn:"Creative design and practical digital tools, built independently.",footerContactLabelBn:"GitHub-এ যোগাযোগ করুন ↗",footerContactLabelEn:"Connect on GitHub ↗",footerContactUrl:"https://github.com/AlmuafyDesign",footerLocationBn:"বাংলাদেশ",footerLocationEn:"Bangladesh",footerRightsBn:"সর্বস্বত্ব সংরক্ষিত।",footerRightsEn:"All rights reserved."};
const $ = (selector) => document.querySelector(selector);
export async function setupAdvancedSettings(database, toast) {
  const form = $("#advanced-settings-form");
  const status = $("#settings-status");
  const ref = doc(database, "siteSettings", "public");
  try {
    const snapshot = await getDoc(ref);
    const settings = snapshot.exists() ? {...DEFAULTS, ...snapshot.data()} : DEFAULTS;
    form.querySelectorAll("[data-setting]").forEach((input) => { const value = settings[input.dataset.setting]; if (input.type === "checkbox") input.checked = Boolean(value); else if (value !== undefined && value !== null) input.value = value; });
    status.textContent = snapshot.exists() ? "সর্বশেষ সংরক্ষিত সেটিংস লোড হয়েছে।" : "ডিফল্ট সেটিংস প্রস্তুত; পরিবর্তন করে সংরক্ষণ করুন।";
  } catch (error) { status.textContent = "সেটিংস লোড করা যায়নি: " + error.message; }
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector("button[type=submit]");
    button.disabled = true; status.textContent = "সংরক্ষণ হচ্ছে…";
    const settings = {...DEFAULTS};
    form.querySelectorAll("[data-setting]").forEach((input) => { settings[input.dataset.setting] = input.type === "checkbox" ? input.checked : input.value.trim(); });
    try { const contact = new URL(settings.contactUrl); if (contact.protocol !== "https:") throw new Error("যোগাযোগের URL অবশ্যই HTTPS হতে হবে।"); await setDoc(ref, {...settings, updatedAt: serverTimestamp()}); status.textContent = "সেটিংস সংরক্ষিত। পাবলিক সাইটে পরিবর্তন প্রয়োগ হতে কিছুক্ষণ লাগতে পারে."; toast("ওয়েবসাইট সেটিংস সংরক্ষণ হয়েছে"); }
    catch (error) { status.textContent = "সংরক্ষণ ব্যর্থ: " + error.message; }
    finally { button.disabled = false; }
  });
}

