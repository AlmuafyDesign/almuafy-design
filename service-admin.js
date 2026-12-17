import {
  addDoc, collection, deleteDoc, doc, getDocs, orderBy, query,
  serverTimestamp, setDoc, updateDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";
import { DEFAULT_SERVICES, SERVICE_ACCENTS, SERVICE_ICONS, serviceIconMarkup } from "./service-data.js?v=services-v1";
import { compressImageFile, isStoredImage, showImagePreview } from "./image-upload.js?v=direct-image-input-v1";

const $ = (selector) => document.querySelector(selector);
const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

export async function setupServiceAdmin(database, toast) {
  const form = $("#service-form");
  const list = $("#service-admin-list");
  const message = $("#service-message");
  const saveButton = $("#service-save");
  const collectionRef = collection(database, "services");
  let entries = [];
  let selectedServiceImage = "";
  let editingServiceImage = "";
  let clearServiceImage = false;

  const updateImagePreview = (image) => showImagePreview($("#service-image-preview-wrap"), $("#service-image-preview"), image);

  const readEntries = async () => {
    let snapshot = await getDocs(query(collectionRef, orderBy("sortOrder", "asc")));
    if (snapshot.empty) {
      await Promise.all(DEFAULT_SERVICES.map(({ id, ...item }) => setDoc(doc(database, "services", id), {
        ...item, createdAt: serverTimestamp(), updatedAt: serverTimestamp()
      })));
      snapshot = await getDocs(query(collectionRef, orderBy("sortOrder", "asc")));
    }
    entries = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))
      .sort((a, b) => (Number(a.sortOrder) || 0) - (Number(b.sortOrder) || 0));
  };

  const resetForm = () => {
    form.reset();
    selectedServiceImage = "";
    editingServiceImage = "";
    clearServiceImage = false;
    updateImagePreview("");
    $("#service-edit-id").value = "";
    $("#service-order").value = String(entries.length + 1);
    $("#service-active").checked = true;
    saveButton.textContent = "সেবা যোগ করুন";
    $("#service-cancel").hidden = true;
  };

  const render = () => {
    if (!entries.length) {
      list.innerHTML = '<div class="service-admin-empty">এখনও কোনো সেবা যোগ করা হয়নি।</div>';
      return;
    }
    list.innerHTML = entries.map((item, index) => {
      const title = item.titleBn || item.titleEn || "নামহীন সেবা";
      const accent = SERVICE_ACCENTS.includes(item.accent) ? item.accent : "ocean";
      const image = isStoredImage(item.imageData) ? '<img class="service-admin-photo" src="' + item.imageData + '" alt="" loading="lazy">' : '<span class="service-admin-icon service-accent--' + accent + '">' + serviceIconMarkup(item.icon) + '</span>';
      return '<article class="service-admin-item">' +
        image +
        '<span class="service-admin-copy"><b>' + escape(title) + '</b><small>' + escape(item.titleEn || "") + ' · ' + (item.active === false ? "লুকানো" : "প্রকাশিত") + '</small></span>' +
        '<span class="service-admin-order">' + String(index + 1).padStart(2, "0") + '</span>' +
        '<span class="service-admin-actions"><button type="button" data-service-edit="' + escape(item.id) + '">সম্পাদনা</button><button type="button" class="danger" data-service-delete="' + escape(item.id) + '">মুছুন</button></span>' +
        '</article>';
    }).join("");

    list.querySelectorAll("[data-service-edit]").forEach((button) => {
      button.addEventListener("click", () => {
        const item = entries.find((entry) => entry.id === button.dataset.serviceEdit);
        if (!item) return;
        $("#service-edit-id").value = item.id;
        $("#service-title-bn").value = item.titleBn || "";
        $("#service-title-en").value = item.titleEn || "";
        $("#service-description-bn").value = item.descriptionBn || "";
        $("#service-description-en").value = item.descriptionEn || "";
        $("#service-icon").value = SERVICE_ICONS.includes(item.icon) ? item.icon : "brand";
        $("#service-accent").value = SERVICE_ACCENTS.includes(item.accent) ? item.accent : "ocean";
        $("#service-order").value = String(item.sortOrder || 1);
        $("#service-active").checked = item.active !== false;
        selectedServiceImage = "";
        editingServiceImage = isStoredImage(item.imageData) ? item.imageData : "";
        clearServiceImage = false;
        updateImagePreview(editingServiceImage);
        saveButton.textContent = "পরিবর্তন সংরক্ষণ করুন";
        $("#service-cancel").hidden = false;
        message.textContent = "সেবা সম্পাদনার জন্য ফর্মে আনা হয়েছে।";
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    list.querySelectorAll("[data-service-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        const item = entries.find((entry) => entry.id === button.dataset.serviceDelete);
        if (!item || !window.confirm("“" + (item.titleBn || item.titleEn) + "” সেবাটি মুছে ফেলবেন?")) return;
        button.disabled = true;
        try {
          await deleteDoc(doc(database, "services", item.id));
          await readEntries();
          render();
          resetForm();
          message.textContent = "সেবাটি মুছে ফেলা হয়েছে।";
          toast("সেবা মুছে ফেলা হয়েছে");
        } catch (error) {
          button.disabled = false;
          message.textContent = "মুছতে সমস্যা হয়েছে: " + error.message;
        }
      });
    });
  };

  try {
    await readEntries();
    render();
    resetForm();
  } catch (error) {
    message.textContent = "সেবা লোড করা যায়নি: " + error.message;
  }

  $("#service-image-file").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    message.textContent = "ছবি ছোট করে প্রস্তুত করা হচ্ছে…";
    try {
      selectedServiceImage = await compressImageFile(file);
      clearServiceImage = false;
      updateImagePreview(selectedServiceImage);
      message.textContent = "ছবির preview প্রস্তুত।";
    } catch (error) {
      event.target.value = "";
      message.textContent = error.message;
    }
  });

  $("#service-image-clear").addEventListener("click", () => {
    selectedServiceImage = "";
    editingServiceImage = "";
    clearServiceImage = true;
    $("#service-image-file").value = "";
    updateImagePreview("");
    message.textContent = "এই সেবা কার্ডে ছবি থাকবে না।";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const id = $("#service-edit-id").value;
    const fields = {
      titleBn: $("#service-title-bn").value.trim(),
      titleEn: $("#service-title-en").value.trim(),
      descriptionBn: $("#service-description-bn").value.trim(),
      descriptionEn: $("#service-description-en").value.trim(),
      icon: $("#service-icon").value,
      accent: $("#service-accent").value,
      sortOrder: Math.max(1, Math.min(99, Math.round(Number($("#service-order").value) || entries.length + 1))),
      active: $("#service-active").checked,
      imageData: clearServiceImage ? "" : selectedServiceImage || editingServiceImage || entries.find((item) => item.id === id)?.imageData || "",
      updatedAt: serverTimestamp()
    };
    saveButton.disabled = true;
    message.textContent = id ? "পরিবর্তন সংরক্ষণ হচ্ছে…" : "নতুন সেবা যোগ হচ্ছে…";
    try {
      if (id) await updateDoc(doc(database, "services", id), fields);
      else await addDoc(collectionRef, { ...fields, createdAt: serverTimestamp() });
      await readEntries();
      render();
      resetForm();
      message.textContent = id ? "সেবার পরিবর্তন সংরক্ষিত হয়েছে।" : "নতুন সেবা যোগ হয়েছে।";
      toast(id ? "সেবা আপডেট হয়েছে" : "নতুন সেবা যোগ হয়েছে");
    } catch (error) {
      message.textContent = "সংরক্ষণ করা যায়নি: " + error.message;
    } finally {
      saveButton.disabled = false;
    }
  });

  $("#service-cancel").addEventListener("click", () => {
    resetForm();
    message.textContent = "সম্পাদনা বাতিল হয়েছে।";
  });
}
