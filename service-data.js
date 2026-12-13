export const DEFAULT_SERVICES = [
  {
    id: "brand-identity",
    titleBn: "ব্র্যান্ড আইডেন্টিটি",
    titleEn: "Brand identity",
    descriptionBn: "লোগো, রঙ, টাইপোগ্রাফি ও ব্র্যান্ডের নিজস্ব ভিজ্যুয়াল ভাষা।",
    descriptionEn: "Logo, colour, typography, and a visual language your brand can own.",
    icon: "brand",
    accent: "ocean",
    sortOrder: 1,
    active: true
  },
  {
    id: "social-design",
    titleBn: "সোশ্যাল মিডিয়া ডিজাইন",
    titleEn: "Social media design",
    descriptionBn: "ক্যাম্পেইন, পোস্ট ও কভার—একই ধারায় চেনা যায় এমন কনটেন্ট।",
    descriptionEn: "Campaigns, posts, and covers that feel consistent and recognisable.",
    icon: "social",
    accent: "mint",
    sortOrder: 2,
    active: true
  },
  {
    id: "print-marketing",
    titleBn: "প্রিন্ট ও মার্কেটিং",
    titleEn: "Print & marketing",
    descriptionBn: "প্রচারপত্র, প্যাকেজিং ও ব্যবসার জন্য প্রস্তুত প্রিন্ট ডিজাইন।",
    descriptionEn: "Flyers, packaging, and print-ready designs for your business.",
    icon: "print",
    accent: "amber",
    sortOrder: 3,
    active: true
  }
];

export const SERVICE_ACCENTS = ["ocean", "mint", "amber", "rose", "violet"];
export const SERVICE_ICONS = ["brand", "social", "print", "web", "strategy", "pack", "photo", "campaign"];

export function serviceIconMarkup(name = "brand") {
  const icons = {
    brand: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M9 34 34 9l5 5-25 25H9v-5Z"/><path d="m29 14 5 5M8 9h13M8 15h8M27 39h13M33 33h7"/></svg>',
    social: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="8" y="9" width="32" height="30" rx="3"/><circle cx="18" cy="19" r="3"/><path d="m10 34 10-9 6 5 5-7 7 8M14 5v8M34 5v8"/></svg>',
    print: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 7h24v34H12zM18 14h12M18 20h12M18 27h8M18 33h12"/><path d="M8 12H5v28h23v3"/></svg>',
    web: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="8" width="36" height="30" rx="4"/><path d="M6 16h36M14 12h1M19 12h1M24 12h1M18 24h12M18 29h8M22 38v4M15 42h18"/></svg>',
    strategy: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2"/><path d="m25 23 13-13M31 10h7v7"/></svg>',
    pack: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="m7 15 17-9 17 9v20l-17 9-17-9z"/><path d="m7 15 17 10 17-10M24 25v19M16 10l17 10"/></svg>',
    photo: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="6" y="10" width="36" height="29" rx="4"/><circle cx="17" cy="20" r="4"/><path d="m9 35 10-9 7 6 6-7 7 8M16 10l3-4h10l3 4"/></svg>',
    campaign: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M7 25h7l21 10V13L14 23H7zM14 25l4 14h8l-5-11M39 18l4-3M39 29l4 3M10 18l-3-4"/></svg>'
  };
  return icons[name] || icons.brand;
}
