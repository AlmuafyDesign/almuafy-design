const labels={
'professional-cv-maker':['জীবনবৃত্তান্ত','Professional CV'],'resume-maker':['রিজিউম','Resume'],'cover-letter-maker':['কভার লেটার','Cover Letter'],'job-application-maker':['চাকরির আবেদন','Job Application'],'biodata-maker':['বায়োডাটা','Biodata'],'experience-certificate-maker':['অভিজ্ঞতার সনদ','Experience Certificate'],'salary-certificate-maker':['বেতন সনদ','Salary Certificate'],'leave-application-maker':['ছুটির আবেদন','Leave Application'],'resignation-letter-maker':['পদত্যাগপত্র','Resignation Letter'],'business-letter-generator':['ব্যবসায়িক চিঠি','Business Letter'],'invoice-generator':['ইনভয়েস','Invoice'],'money-receipt-maker':['মানি রিসিট','Money Receipt'],'quotation-maker':['কোটেশন','Quotation'],'purchase-order-maker':['ক্রয় আদেশ','Purchase Order'],'sales-report-generator':['বিক্রয় রিপোর্ট','Sales Report'],'expense-report-maker':['খরচের রিপোর্ট','Expense Report'],'daily-cashbook':['দৈনিক ক্যাশবুক','Daily Cashbook'],'price-list-maker':['দাম তালিকা','Price List'],'delivery-challan-maker':['ডেলিভারি চালান','Delivery Challan'],'attendance-sheet-maker':['উপস্থিতির তালিকা','Attendance Sheet'],'routine-maker':['রুটিন','Routine'],'class-schedule-maker':['ক্লাস শিডিউল','Class Schedule'],'assignment-cover-maker':['অ্যাসাইনমেন্ট কভার','Assignment Cover'],'question-paper-maker':['প্রশ্নপত্র','Question Paper'],'bangla-application-maker':['আবেদনপত্র','Application'],'bangla-petition-maker':['দরখাস্ত','Petition']
};
const esc=(s)=>String(s||'').trim();
export function makeDocument(id,v,lang='bn'){
 const bn=lang==='bn',title=(labels[id]||[id,id])[bn?0:1],date=new Intl.DateTimeFormat(bn?'bn-BD':'en',{dateStyle:'long'}).format(new Date());
 if(id==='attendance-sheet-maker'){
   const rows=(v.items||'').split(/\r?\n/).filter(Boolean);
   return ['Name,Date,Status',...rows.map(x=>'"'+x.replace(/"/g,'""')+',,')].join('\n');
 }
 const lines=[title.toUpperCase(),'='.repeat(Math.min(56,title.length+8)),(bn?'তারিখ: ':'Date: ')+date];
 if(['professional-cv-maker','resume-maker','biodata-maker'].includes(id))lines.push('',bn?'ব্যক্তিগত তথ্য':'Personal information');
 if(v.name)lines.push((bn?'নাম: ':'Name: ')+esc(v.name));
 if(v.address)lines.push((bn?'ঠিকানা: ':'Address: ')+esc(v.address));
 if(v.phone)lines.push((bn?'ফোন: ':'Phone: ')+esc(v.phone));
 if(v.email)lines.push('Email: '+esc(v.email));
 if(v.amount)lines.push((bn?'পরিমাণ / মোট: ':'Amount / total: ')+esc(v.amount));
 if(v.items)lines.push('',(bn?'তালিকা / বিবরণ:':'Items / details:')+'\n'+esc(v.items));
 if(v.notes)lines.push('',(bn?'বিষয় / অতিরিক্ত তথ্য:':'Subject / details:')+'\n'+esc(v.notes));
 if(['leave-application-maker','job-application-maker','bangla-application-maker','bangla-petition-maker','resignation-letter-maker','cover-letter-maker'].includes(id))lines.splice(3,0,bn?'বরাবর,\nপ্রধান / ব্যবস্থাপক\n\nজনাব,\nবিনীত নিবেদন এই যে,':'To,\nThe Manager\n\nDear Sir/Madam,\nI respectfully request that,');
 if(['invoice-generator','quotation-maker','purchase-order-maker','money-receipt-maker'].includes(id))lines.push('',bn?'ধন্যবাদ':'Thank you');
 if(id==='experience-certificate-maker'||id==='salary-certificate-maker')lines.push('',bn?'উপরোক্ত তথ্য সত্য বলে প্রত্যয়ন করা হলো।':'This is to certify that the details above are true.');
 lines.push('',bn?'স্বাক্ষর: ____________________':'Signature: ____________________');
 return lines.join('\n');
}
