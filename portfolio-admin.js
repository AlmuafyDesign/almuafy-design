import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, limit, serverTimestamp, updateDoc, writeBatch } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';
import { compressImageFile, isStoredImage, showImagePreview } from './image-upload.js?v=direct-image-input-v1';

const $ = (id) => document.getElementById(id);
let database;
let editingId = null;
let editingCategoryId = null;
let initialized = false;
let categories = [];
let portfolioItems = [];
let selectedPortfolioImage = '';
let editingPortfolioImage = '';
let editingPortfolioImageUrl = '';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function safeImageUrl(value) {
  try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; }
  catch { return ''; }
}

function portfolioImageSource(item) {
  if (isStoredImage(item.imageData)) return item.imageData;
  return safeImageUrl(item.imageUrl);
}

function updatePortfolioPreview(source) {
  showImagePreview($('portfolio-image-preview-wrap'), $('portfolio-image-preview'), source);
}

function categoryFor(item) {
  return categories.find((category) => category.id === item.categoryId)
    || categories.find((category) => category.nameBn === item.categoryBn && category.nameEn === item.categoryEn)
    || null;
}

function compareCategories(a, b) {
  const orderA = Number(a.sortOrder) || Number.MAX_SAFE_INTEGER;
  const orderB = Number(b.sortOrder) || Number.MAX_SAFE_INTEGER;
  return orderA - orderB || String(a.nameBn || '').localeCompare(String(b.nameBn || ''), 'bn');
}

function populateCategorySelects(selectedId = '') {
  const bn = $('portfolio-category-bn');
  const en = $('portfolio-category-en');
  const optionHtml = categories.map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.nameBn)}</option>`).join('');
  const enHtml = categories.map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.nameEn)}</option>`).join('');
  bn.innerHTML = `<option value="">${categories.length ? 'বাংলা ক্যাটাগরি বাছুন' : 'আগে একটি ক্যাটাগরি যোগ করুন'}</option>${optionHtml}`;
  en.innerHTML = `<option value="">${categories.length ? 'Select a category' : 'Add a category first'}</option>${enHtml}`;
  bn.value = selectedId;
  en.value = selectedId;
}

function renderCategories() {
  const root = $('portfolio-category-list');
  root.innerHTML = categories.length ? categories.map((category, index) => {
    const width = Number(category.ratioWidth) || 4;
    const height = Number(category.ratioHeight) || 5;
    const order = Number(category.sortOrder) || index + 1;
    const count = portfolioItems.filter((item) => item.categoryId === category.id || (!item.categoryId && item.categoryBn === category.nameBn && item.categoryEn === category.nameEn)).length;
    return `<article class="portfolio-category-item"><span class="category-ratio-swatch" data-order="${order}" style="aspect-ratio:${width}/${height}"></span><div class="portfolio-category-copy"><b>${escapeHtml(category.nameBn)}</b><small>ক্রম ${order} · ${escapeHtml(category.nameEn)} · ${width}:${height} · ${count}টি কাজ</small></div><div class="portfolio-admin-actions"><button type="button" data-category-edit="${escapeHtml(category.id)}">সম্পাদনা</button><button type="button" class="delete" data-category-delete="${escapeHtml(category.id)}">মুছুন</button></div></article>`;
  }).join('') : '<p class="empty-notices">এখনো কোনো ক্যাটাগরি নেই। নাম ও কার্ডের অনুপাত দিয়ে প্রথমটি যোগ করুন।</p>';

  root.querySelectorAll('[data-category-edit]').forEach((button) => button.addEventListener('click', () => {
    const category = categories.find((item) => item.id === button.dataset.categoryEdit);
    if (!category) return;
    editingCategoryId = category.id;
    $('category-edit-id').value = category.id;
    $('category-name-bn').value = category.nameBn;
    $('category-name-en').value = category.nameEn;
    $('category-ratio-width').value = category.ratioWidth || 4;
    $('category-ratio-height').value = category.ratioHeight || 5;
    $('category-order').value = category.sortOrder || categories.findIndex((entry) => entry.id === category.id) + 1;
    $('category-ratio-preset').value = 'custom';
    $('category-save').textContent = 'ক্যাটাগরির পরিবর্তন সংরক্ষণ করুন';
    $('category-cancel').hidden = false;
    $('category-message').textContent = 'ক্যাটাগরির নাম ও মাপ সম্পাদনা হচ্ছে।';
    $('portfolio-category-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));

  root.querySelectorAll('[data-category-delete]').forEach((button) => button.addEventListener('click', async () => {
    const category = categories.find((item) => item.id === button.dataset.categoryDelete);
    if (!category) return;
    const count = portfolioItems.filter((item) => item.categoryId === category.id || (!item.categoryId && item.categoryBn === category.nameBn && item.categoryEn === category.nameEn)).length;
    if (count) { $('category-message').textContent = `এই ক্যাটাগরিতে ${count}টি ডিজাইন আছে। আগে প্রতিটি ডিজাইন অন্য ক্যাটাগরিতে সরিয়ে নিন, তারপর মুছতে পারবেন।`; return; }
    if (!confirm(`“${category.nameBn}” ক্যাটাগরিটি মুছে দেবেন?`)) return;
    try {
      await deleteDoc(doc(database, 'portfolioCategories', category.id));
      categories = categories.filter((item) => item.id !== category.id).sort(compareCategories);
      const batch = writeBatch(database);
      categories.forEach((item, index) => batch.update(doc(database, 'portfolioCategories', item.id), { sortOrder: index + 1, updatedAt: serverTimestamp() }));
      await batch.commit();
      categories = categories.map((item, index) => ({ ...item, sortOrder: index + 1 }));
      renderCategories(); populateCategorySelects();
      $('category-message').textContent = 'ক্যাটাগরিটি মুছে ফেলা হয়েছে।';
    } catch (error) { $('category-message').textContent = `মুছতে সমস্যা হয়েছে: ${error.message}`; }
  }));
}

async function migrateLegacyCategories() {
  const categorySnapshot = await getDocs(query(collection(database, 'portfolioCategories'), limit(200)));
  categories = categorySnapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id }));
  const itemSnapshot = await getDocs(query(collection(database, 'portfolioItems'), orderBy('createdAt', 'desc'), limit(500)));
  portfolioItems = itemSnapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id }));

  const pairs = new Map();
  portfolioItems.forEach((item) => {
    const bn = String(item.categoryBn || '').trim();
    const en = String(item.categoryEn || '').trim();
    if (!bn && !en) return;
    const key = `${bn}\u0000${en}`;
    if (!pairs.has(key)) pairs.set(key, { bn, en });
  });

  for (const pair of pairs.values()) {
    if (categories.some((category) => category.nameBn === pair.bn && category.nameEn === pair.en)) continue;
    const saved = { nameBn: pair.bn || pair.en, nameEn: pair.en || pair.bn, ratioWidth: 4, ratioHeight: 5, sortOrder: categories.length + 1, createdAt: serverTimestamp(), updatedAt: serverTimestamp() };
    const created = await addDoc(collection(database, 'portfolioCategories'), saved);
    categories.push({ ...saved, id: created.id, createdAt: new Date(), updatedAt: new Date() });
  }

  const updates = portfolioItems.filter((item) => !item.categoryId).map((item) => {
    const category = categories.find((entry) => entry.nameBn === item.categoryBn && entry.nameEn === item.categoryEn);
    return category ? { id: item.id, categoryId: category.id } : null;
  }).filter(Boolean);
  for (let index = 0; index < updates.length; index += 450) {
    const batch = writeBatch(database);
    updates.slice(index, index + 450).forEach((item) => batch.update(doc(database, 'portfolioItems', item.id), { categoryId: item.categoryId, updatedAt: serverTimestamp() }));
    await batch.commit();
  }
  if (updates.length) portfolioItems = portfolioItems.map((item) => ({ ...item, ...(updates.find((entry) => entry.id === item.id) || {}) }));
  categories.sort(compareCategories);
  if (categories.some((category, index) => Number(category.sortOrder) !== index + 1)) {
    const batch = writeBatch(database);
    categories.forEach((category, index) => batch.update(doc(database, 'portfolioCategories', category.id), { sortOrder: index + 1, updatedAt: serverTimestamp() }));
    await batch.commit();
    categories = categories.map((category, index) => ({ ...category, sortOrder: index + 1 }));
  }
  populateCategorySelects(); renderCategories();
}

function resetCategoryForm(message = '') {
  $('portfolio-category-form').reset();
  $('category-edit-id').value = '';
  $('category-ratio-width').value = 4;
  $('category-ratio-height').value = 5;
  $('category-order').value = Math.min(200, categories.length + 1);
  editingCategoryId = null;
  $('category-cancel').hidden = true;
  $('category-save').textContent = 'ক্যাটাগরি সংরক্ষণ করুন';
  $('category-message').textContent = message;
}

function resetForm(message = '') {
  $('portfolio-form').reset();
  $('portfolio-client-fields').hidden = true;
  $('portfolio-client-bn').required = false;
  $('portfolio-client-en').required = false;
  selectedPortfolioImage = '';
  editingPortfolioImage = '';
  editingPortfolioImageUrl = '';
  updatePortfolioPreview('');
  editingId = null;
  $('portfolio-cancel').hidden = true;
  $('portfolio-save').textContent = 'প্রজেক্ট সংরক্ষণ করুন';
  $('portfolio-message').textContent = message;
  populateCategorySelects();
}

function beginEdit(item) {
  editingId = item.id;
  $('portfolio-title-bn').value = item.titleBn || '';
  $('portfolio-title-en').value = item.titleEn || '';
  const category = categoryFor(item);
  populateCategorySelects(category?.id || '');
  selectedPortfolioImage = '';
  editingPortfolioImage = isStoredImage(item.imageData) ? item.imageData : '';
  editingPortfolioImageUrl = safeImageUrl(item.imageUrl);
  updatePortfolioPreview(editingPortfolioImage || editingPortfolioImageUrl);
  $('portfolio-description-bn').value = item.descriptionBn || '';
  $('portfolio-description-en').value = item.descriptionEn || '';
  $('portfolio-client-work').checked = Boolean(item.clientWork);
  $('portfolio-client-bn').value = item.clientNameBn || '';
  $('portfolio-client-en').value = item.clientNameEn || '';
  $('portfolio-client-fields').hidden = !item.clientWork;
  $('portfolio-client-bn').required = Boolean(item.clientWork);
  $('portfolio-client-en').required = Boolean(item.clientWork);
  $('portfolio-featured').checked = Boolean(item.featured);
  $('portfolio-published').checked = Boolean(item.published);
  $('portfolio-save').textContent = 'পরিবর্তন সংরক্ষণ করুন';
  $('portfolio-cancel').hidden = false;
  $('portfolio-message').textContent = 'প্রজেক্ট সম্পাদনা হচ্ছে';
  $('portfolio-form').scrollIntoView({ behavior: 'smooth', block: 'center' });
}

async function loadPortfolio() {
  const root = $('portfolio-list');
  try {
    const snapshot = await getDocs(query(collection(database, 'portfolioItems'), orderBy('createdAt', 'desc'), limit(100)));
    $('portfolio-count').textContent = String(snapshot.size);
    root.innerHTML = snapshot.empty ? '<p class="empty-notices">এখনো কোনো পোর্টফোলিও প্রজেক্ট যোগ করা হয়নি।</p>' : snapshot.docs.map((entry) => {
      const item = { ...entry.data(), id: entry.id };
      const image = portfolioImageSource(item);
      const category = categoryFor(item);
      return `<article class="portfolio-admin-item"><div class="portfolio-admin-thumb">${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">` : '<span>ছবির লিংকটি সঠিক নয়</span>'}</div><div class="portfolio-admin-copy"><small>${escapeHtml(category?.nameBn || item.categoryBn || '')} · ${item.published ? 'প্রকাশিত' : 'খসড়া'}${item.featured ? ' · নির্বাচিত' : ''}${item.clientWork ? ` · Client: ${escapeHtml(item.clientNameBn || item.clientNameEn || '')}` : ''}</small><h4>${escapeHtml(item.titleBn || '')}</h4><p>${escapeHtml(item.titleEn || '')}</p></div><div class="portfolio-admin-actions"><button type="button" data-edit="${escapeHtml(item.id)}">সম্পাদনা</button><button type="button" class="delete" data-delete="${escapeHtml(item.id)}">মুছুন</button></div></article>`;
    }).join('');
    root.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => {
      const item = snapshot.docs.find((entry) => entry.id === button.dataset.edit)?.data();
      if (item) beginEdit({ ...item, id: button.dataset.edit });
    }));
    root.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', async () => {
      if (!confirm('এই পোর্টফোলিও প্রজেক্টটি মুছে দেবেন?')) return;
      try { await deleteDoc(doc(database, 'portfolioItems', button.dataset.delete)); await migrateLegacyCategories(); await loadPortfolio(); }
      catch (error) { $('portfolio-message').textContent = `মুছতে সমস্যা হয়েছে: ${error.message}`; }
    }));
  } catch (error) { root.innerHTML = `<p class="error-text">পোর্টফোলিও লোড করা যায়নি: ${escapeHtml(error.message)}</p>`; }
}

export async function setupPortfolioAdmin(db) {
  database = db;
  if (!initialized) {
    initialized = true;
    $('portfolio-image-file').addEventListener('change', async (event) => {
      const file = event.target.files?.[0];
      if (!file) return;
      $('portfolio-message').textContent = 'ছবি ছোট করে প্রস্তুত করা হচ্ছে…';
      try {
        selectedPortfolioImage = await compressImageFile(file);
        updatePortfolioPreview(selectedPortfolioImage);
        $('portfolio-message').textContent = 'ছবির preview প্রস্তুত।';
      } catch (error) {
        event.target.value = '';
        $('portfolio-message').textContent = error.message;
      }
    });
    $('category-ratio-preset').addEventListener('change', (event) => {
      const [width, height] = event.target.value.split(':').map(Number);
      if (width && height) { $('category-ratio-width').value = width; $('category-ratio-height').value = height; }
    });
    $('portfolio-category-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const nameBn = $('category-name-bn').value.trim();
      const nameEn = $('category-name-en').value.trim();
      const ratioWidth = Number($('category-ratio-width').value);
      const ratioHeight = Number($('category-ratio-height').value);
      const requestedOrder = Number($('category-order').value);
      if (!nameBn || !nameEn || !Number.isInteger(ratioWidth) || !Number.isInteger(ratioHeight) || ratioWidth < 1 || ratioHeight < 1 || ratioWidth > 20 || ratioHeight > 20 || !Number.isInteger(requestedOrder) || requestedOrder < 1 || requestedOrder > 200) { $('category-message').textContent = 'নাম, ১–২০০ এর serial এবং ১–২০ এর মধ্যে পূর্ণসংখ্যার card ratio দিন।'; return; }
      if (categories.some((category) => category.id !== editingCategoryId && category.nameBn.toLowerCase() === nameBn.toLowerCase() && category.nameEn.toLowerCase() === nameEn.toLowerCase())) { $('category-message').textContent = 'এই ক্যাটাগরিটি আগে থেকেই আছে।'; return; }
      const data = { nameBn, nameEn, ratioWidth, ratioHeight, sortOrder: requestedOrder, updatedAt: serverTimestamp() };
      try {
        let targetId = editingCategoryId;
        if (editingCategoryId) await updateDoc(doc(database, 'portfolioCategories', editingCategoryId), data);
        else { data.createdAt = serverTimestamp(); const created = await addDoc(collection(database, 'portfolioCategories'), data); targetId = created.id; }
        const reordered = categories.filter((item) => item.id !== targetId).sort(compareCategories);
        const newCategory = { id: targetId, nameBn, nameEn, ratioWidth, ratioHeight, sortOrder: requestedOrder };
        reordered.splice(Math.min(requestedOrder - 1, reordered.length), 0, newCategory);
        const batch = writeBatch(database);
        reordered.forEach((item, index) => batch.update(doc(database, 'portfolioCategories', item.id), { sortOrder: index + 1, updatedAt: serverTimestamp() }));
        await batch.commit();
        await migrateLegacyCategories();
        resetCategoryForm(editingCategoryId ? 'ক্যাটাগরির পরিবর্তন সংরক্ষিত হয়েছে।' : 'নতুন ক্যাটাগরি যোগ হয়েছে.');
        await loadPortfolio();
      } catch (error) { $('category-message').textContent = `সংরক্ষণ করা যায়নি: ${error.message}`; }
    });
    $('category-cancel').addEventListener('click', () => resetCategoryForm());
    $('portfolio-category-bn').addEventListener('change', () => { $('portfolio-category-en').value = $('portfolio-category-bn').value; });
    $('portfolio-category-en').addEventListener('change', () => { $('portfolio-category-bn').value = $('portfolio-category-en').value; });
    $('portfolio-client-work').addEventListener('change', () => {
      const enabled = $('portfolio-client-work').checked;
      $('portfolio-client-fields').hidden = !enabled;
      $('portfolio-client-bn').required = enabled;
      $('portfolio-client-en').required = enabled;
    });

    $('portfolio-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const imageData = selectedPortfolioImage || editingPortfolioImage;
      const imageUrl = imageData ? '' : editingPortfolioImageUrl;
      if (!imageData && !imageUrl) { $('portfolio-message').textContent = 'প্রজেক্টের জন্য একটি ছবি বাছুন।'; return; }
      const category = categories.find((item) => item.id === $('portfolio-category-bn').value);
      if (!category) { $('portfolio-message').textContent = 'আগে ক্যাটাগরি যোগ করে একটি ক্যাটাগরি বাছুন।'; return; }
      const clientWork = $('portfolio-client-work').checked;
      const clientNameBn = $('portfolio-client-bn').value.trim();
      const clientNameEn = $('portfolio-client-en').value.trim();
      if (clientWork && (!clientNameBn || !clientNameEn)) { $('portfolio-message').textContent = 'Client work দেখাতে ক্লায়েন্টের বাংলা ও ইংরেজি নাম দিন।'; return; }
      const fields = {
        titleBn: $('portfolio-title-bn').value.trim(), titleEn: $('portfolio-title-en').value.trim(),
        categoryId: category.id, categoryBn: category.nameBn, categoryEn: category.nameEn, imageUrl,
        descriptionBn: $('portfolio-description-bn').value.trim(), descriptionEn: $('portfolio-description-en').value.trim(),
        clientWork, clientNameBn, clientNameEn,
        featured: $('portfolio-featured').checked, published: $('portfolio-published').checked, updatedAt: serverTimestamp()
      };
      if (imageData) fields.imageData = imageData;
      try {
        let successMessage;
        if (editingId) { await updateDoc(doc(database, 'portfolioItems', editingId), fields); successMessage = 'প্রজেক্টের পরিবর্তন সংরক্ষিত হয়েছে।'; }
        else { await addDoc(collection(database, 'portfolioItems'), { ...fields, createdAt: serverTimestamp() }); successMessage = 'নতুন প্রজেক্ট যোগ হয়েছে।'; }
        resetForm(successMessage);
        await migrateLegacyCategories(); await loadPortfolio();
      } catch (error) { $('portfolio-message').textContent = `সংরক্ষণ করা যায়নি: ${error.message}`; }
    });
    $('portfolio-cancel').addEventListener('click', () => resetForm());
  }
  await migrateLegacyCategories();
  await loadPortfolio();
}
