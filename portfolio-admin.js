import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy, limit, serverTimestamp, updateDoc } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js';

const $ = (id) => document.getElementById(id);
let database;
let editingId = null;
let initialized = false;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

function resetForm(message = '') {
  $('portfolio-form').reset();
  editingId = null;
  $('portfolio-cancel').hidden = true;
  $('portfolio-save').textContent = 'প্রজেক্ট সংরক্ষণ করুন';
  $('portfolio-message').textContent = message;
}

function beginEdit(item) {
  editingId = item.id;
  $('portfolio-title-bn').value = item.titleBn || '';
  $('portfolio-title-en').value = item.titleEn || '';
  $('portfolio-category-bn').value = item.categoryBn || '';
  $('portfolio-category-en').value = item.categoryEn || '';
  $('portfolio-image').value = item.imageUrl || '';
  $('portfolio-description-bn').value = item.descriptionBn || '';
  $('portfolio-description-en').value = item.descriptionEn || '';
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
      const image = safeImageUrl(item.imageUrl);
      return `<article class="portfolio-admin-item"><div class="portfolio-admin-thumb">${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">` : '<span>ছবির লিংকটি সঠিক নয়</span>'}</div><div class="portfolio-admin-copy"><small>${escapeHtml(item.categoryBn || '')} · ${item.published ? 'প্রকাশিত' : 'খসড়া'}${item.featured ? ' · নির্বাচিত' : ''}</small><h4>${escapeHtml(item.titleBn || '')}</h4><p>${escapeHtml(item.titleEn || '')}</p></div><div class="portfolio-admin-actions"><button type="button" data-edit="${escapeHtml(item.id)}">সম্পাদনা</button><button type="button" class="delete" data-delete="${escapeHtml(item.id)}">মুছুন</button></div></article>`;
    }).join('');
    root.querySelectorAll('[data-edit]').forEach((button) => button.addEventListener('click', () => {
      const item = snapshot.docs.find((entry) => entry.id === button.dataset.edit)?.data();
      if (item) beginEdit({ ...item, id: button.dataset.edit });
    }));
    root.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', async () => {
      if (!confirm('এই পোর্টফোলিও প্রজেক্টটি মুছে দেবেন?')) return;
      try {
        await deleteDoc(doc(database, 'portfolioItems', button.dataset.delete));
        await loadPortfolio();
      } catch (error) {
        $('portfolio-message').textContent = `মুছতে সমস্যা হয়েছে: ${error.message}`;
      }
    }));
  } catch (error) {
    root.innerHTML = `<p class="error-text">পোর্টফোলিও লোড করা যায়নি: ${escapeHtml(error.message)}</p>`;
  }
}

export async function setupPortfolioAdmin(db) {
  database = db;
  if (!initialized) {
    initialized = true;
    $('portfolio-form').addEventListener('submit', async (event) => {
      event.preventDefault();
      const imageUrl = safeImageUrl($('portfolio-image').value.trim());
      if (!imageUrl) {
        $('portfolio-message').textContent = 'ছবির URL অবশ্যই HTTPS লিংক হতে হবে।';
        return;
      }
      const fields = {
        titleBn: $('portfolio-title-bn').value.trim(),
        titleEn: $('portfolio-title-en').value.trim(),
        categoryBn: $('portfolio-category-bn').value.trim(),
        categoryEn: $('portfolio-category-en').value.trim(),
        imageUrl,
        descriptionBn: $('portfolio-description-bn').value.trim(),
        descriptionEn: $('portfolio-description-en').value.trim(),
        featured: $('portfolio-featured').checked,
        published: $('portfolio-published').checked,
        updatedAt: serverTimestamp()
      };
      try {
        let successMessage;
        if (editingId) {
          await updateDoc(doc(database, 'portfolioItems', editingId), fields);
          successMessage = 'প্রজেক্টের পরিবর্তন সংরক্ষিত হয়েছে।';
        } else {
          await addDoc(collection(database, 'portfolioItems'), { ...fields, createdAt: serverTimestamp() });
          successMessage = 'নতুন প্রজেক্ট যোগ হয়েছে।';
        }
        resetForm(successMessage);
        await loadPortfolio();
      } catch (error) {
        $('portfolio-message').textContent = `সংরক্ষণ করা যায়নি: ${error.message}`;
      }
    });
    $('portfolio-cancel').addEventListener('click', resetForm);
  }
  await loadPortfolio();
}
