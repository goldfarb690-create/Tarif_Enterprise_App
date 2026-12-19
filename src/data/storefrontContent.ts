export interface LocalizedText {
  bn: string;
  en: string;
}

export interface ShowcaseCategory {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  brands: string;
  unitNote: LocalizedText;
  image: string;
  spec: LocalizedText;
}

export interface BlogArticle {
  id: string;
  category: 'steel' | 'cement' | 'roofing' | 'motor';
  categoryLabel: LocalizedText;
  title: LocalizedText;
  excerpt: LocalizedText;
  readTime: LocalizedText;
  date: LocalizedText;
  image: string;
  sections: Array<{
    heading: LocalizedText;
    body: LocalizedText;
  }>;
}

export const STOREFRONT_MEDIA = {
  hero: '/src/assets/images/storefront_hero_warehouse_1797669344640.jpg',
  showroom: '/src/assets/images/about_showroom_team_1797669347551.jpg',
  rod: '/src/assets/images/cat_steel_rod_1797669342871.jpg',
  cement: '/src/assets/images/cat_cement_bags_1797669345439.jpg',
  tin: '/src/assets/images/cat_corrugated_tin_1797669345436.jpg',
  motor: '/src/assets/images/cat_water_pump_motor_1797669345722.jpg',
};

export const SHOWCASE_CATEGORIES: ShowcaseCategory[] = [
  {
    id: 'rod',
    title: { bn: 'টিএমটি রড ও স্টিল', en: 'TMT Steel & Rebar' },
    subtitle: {
      bn: '৮মিমি থেকে ২৫মিমি ৫০০ডব্লিউ রড, সঠিক ওজনে কেজি ও টন হিসাবে',
      en: '8mm to 25mm 500W ribbed steel rods weighed accurately by KG and Ton',
    },
    brands: 'BSRM · AKS · KSRM',
    unitNote: { bn: 'বিক্রি: KG / TON', en: 'Units: KG / TON' },
    image: STOREFRONT_MEDIA.rod,
    spec: { bn: '১ টন = ১০০০ কেজি', en: '1 Ton = 1,000 KG' },
  },
  {
    id: 'cement',
    title: { bn: 'সিমেন্ট (পিসিসি ও ওপিসি)', en: 'Portland Cement' },
    subtitle: {
      bn: 'ছাদ, বিম ও পিলার ঢালাইয়ের জন্য শুষ্ক গুদামে সংরক্ষিত ফ্রেশ ব্যাগ',
      en: 'Freshly stocked dry-stored cement bags for slabs, columns, and masonry',
    },
    brands: 'Shah Cement · Seven Rings · Crown',
    unitNote: { bn: 'বিক্রি: ৫০ কেজি বস্তা', en: 'Units: 50 KG Bag' },
    image: STOREFRONT_MEDIA.cement,
    spec: { bn: 'সতেজ ব্যাচ সরবরাহ', en: 'Fresh batch stock' },
  },
  {
    id: 'tin',
    title: { bn: 'ঢেউটিন ও ছাদ সামগ্রী', en: 'Corrugated Roofing Tin' },
    subtitle: {
      bn: 'মরিচারোধী গ্যালভানাইজড ও রঙিন ঢেউটিন, পিস ও বান্ডিল হিসাবে',
      en: 'Corrosion-resistant galvanized and color-coated sheets by piece or bundle',
    },
    brands: 'PHP · Abul Khair · TK',
    unitNote: { bn: 'বিক্রি: PIECE / BUNDLE', en: 'Units: Piece / Bundle' },
    image: STOREFRONT_MEDIA.tin,
    spec: { bn: '০.২৬মিমি – ০.৪৫মিমি পুরুত্ব', en: '0.26mm – 0.45mm thickness' },
  },
  {
    id: 'motor',
    title: { bn: 'পানির পাম্প ও মোটর', en: 'Water Pumps & Motors' },
    subtitle: {
      bn: 'প্রতিটি মোটরে সিরিয়াল নম্বর ও অফিসিয়াল ওয়ারেন্টি কার্ডসহ বিক্রয়',
      en: 'Every motor tracked by serial number with verified warranty coverage',
    },
    brands: 'Pedrollo · RFL · Gazi',
    unitNote: { bn: 'ওয়ারেন্টি: ১২–২৪ মাস', en: 'Warranty: 12–24 Months' },
    image: STOREFRONT_MEDIA.motor,
    spec: { bn: '০.৫ HP – ৩ HP সিরিজ', en: '0.5 HP – 3 HP series' },
  },
];

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    id: 'rod-weight-calculation',
    category: 'steel',
    categoryLabel: { bn: 'রড ও স্টিল', en: 'Steel & Rebar' },
    title: {
      bn: 'ভবন নির্মাণে রডের সঠিক ওজন ও টন হিসাব করার সহজ নিয়ম',
      en: 'How to accurately calculate steel rebar weight and tonnage',
    },
    excerpt: {
      bn: 'ঢালাইয়ের আগে সাইজ অনুযায়ী রডের ওজন বের করার প্রমাণিত সূত্র (d²/162) ও অপচয় কমানোর বাস্তব পরামর্শ।',
      en: 'Use the standard d²/162 formula to estimate rebar weight by diameter and avoid ordering shortages.',
    },
    readTime: { bn: '৪ মিনিট পড়া', en: '4 min read' },
    date: { bn: 'ডিসেম্বর ২০২৬', en: 'Dec 2026' },
    image: STOREFRONT_MEDIA.rod,
    sections: [
      {
        heading: { bn: 'মূল ওজন সূত্র (d² / 162)', en: 'The Standard Weight Formula' },
        body: {
          bn: 'প্রতি মিটার রডের ওজন কেজিতে বের করতে ব্যাসের (মিলিমিটারে) বর্গকে ১৬২ দিয়ে ভাগ করুন। যেমন ১২মিমি রডের ক্ষেত্রে (১২ × ১২) ÷ ১৬২ = ০.৮৮৮ কেজি প্রতি মিটার। একটি ৪০ ফুট (১২.১৯ মিটার) রডের ওজন প্রায় ১০.৮ কেজি।',
          en: 'To estimate weight in kilograms per meter, square the bar diameter in millimeters and divide by 162. For 12mm steel, (12 × 12) ÷ 162 equals 0.888 kg/m — roughly 10.8 kg per standard 40-foot bar.',
        },
      },
      {
        heading: { bn: 'টনে কনভার্সন ও ক্রয় পরামর্শ', en: 'Converting to Tons Before Ordering' },
        body: {
          bn: '১ টন সমান ১০০০ কেজি। বড় প্রকল্পের ক্ষেত্রে ওজন মাপার ডিজিটাল স্কেল থেকে চালান মিলিয়ে নিন এবং ল্যাপিং ও বাঁধাইয়ের জন্য মোট হিসাবের সাথে ৩%–৫% অতিরিক্ত রড রাখুন।',
          en: 'One metric ton equals 1,000 kg. Always verify bundle weights against a calibrated scale and keep a 3%–5% allowance for laps, bends, and site cutting.',
        },
      },
    ],
  },
  {
    id: 'cement-grade-storage',
    category: 'cement',
    categoryLabel: { bn: 'সিমেন্ট', en: 'Cement Guide' },
    title: {
      bn: 'ছাদ ঢালাইয়ের জন্য PCC বনাম OPC সিমেন্ট: কোনটি নির্বাচন করবেন?',
      en: 'Choosing between PCC and OPC cement for residential construction',
    },
    excerpt: {
      bn: 'স্থায়িত্ব, ফাটল প্রতিরোধ এবং সাইটে সিমেন্ট সতেজ রাখার সঠিক সংরক্ষণ পদ্ধতি জানুন।',
      en: 'Understand durability, heat of hydration, and proper dry storage practices before pouring concrete.',
    },
    readTime: { bn: '৫ মিনিট পড়া', en: '5 min read' },
    date: { bn: 'নভেম্বর ২০২৬', en: 'Nov 2026' },
    image: STOREFRONT_MEDIA.cement,
    sections: [
      {
        heading: { bn: 'কোন কাজে কোন সিমেন্ট?', en: 'Matching Cement Type to the Job' },
        body: {
          bn: 'সাধারণ পিলার, বিম ও ছাদ ঢালাইয়ে OPC সিমেন্ট দ্রুত শক্তি দেয়। অন্যদিকে দেয়াল গাঁথুনি, প্লাস্টার ও আর্দ্র পরিবেশের জন্য PCC সিমেন্ট বেশি টেকসই এবং ফাটল কমাতে সহায়তা করে।',
          en: 'OPC delivers faster early strength for beams, columns, and slabs. PCC offers better long-term resistance to cracking and moisture, making it ideal for plastering and masonry.',
        },
      },
      {
        heading: { bn: 'গুদামে ও সাইটে সংরক্ষণ', en: 'Keeping Bags Dry on Site' },
        body: {
          bn: 'সিমেন্টের বস্তা কখনো সরাসরি স্যাঁতসেঁতে মেঝেতে বা দেয়াল ঘেঁষে রাখবেন না। কাঠের প্যালেটের উপর দেয়াল থেকে অন্তত ১ ফুট দূরে এবং ১০ বস্তার বেশি উচ্চতা না করে সাজিয়ে রাখুন।',
          en: 'Never stack cement directly on bare concrete or against damp walls. Place sacks on timber pallets at least one foot away from walls and keep stacks no higher than 10 bags.',
        },
      },
    ],
  },
  {
    id: 'tin-thickness-guide',
    category: 'roofing',
    categoryLabel: { bn: 'টিন ও ছাদ', en: 'Roofing & Tin' },
    title: {
      bn: 'দীর্ঘস্থায়ী চালের জন্য ঢেউটিনের পুরুত্ব ও জিংক কোটিং যাচাইয়ের উপায়',
      en: 'How to verify corrugated tin thickness and rust resistance',
    },
    excerpt: {
      bn: '০.২৬মিমি থেকে ০.৪৫মিমি ঢেউটিনের ব্যবহারিক পার্থক্য এবং বান্ডিল গুনতে যে বিষয়গুলো দেখা জরুরি।',
      en: 'Compare real-world applications from 0.26mm to 0.45mm sheets and know what to check inside each bundle.',
    },
    readTime: { bn: '৩ মিনিট পড়া', en: '3 min read' },
    date: { bn: 'অক্টোবর ২০২৬', en: 'Oct 2026' },
    image: STOREFRONT_MEDIA.tin,
    sections: [
      {
        heading: { bn: 'সঠিক পুরুত্ব বেছে নেওয়া', en: 'Selecting the Right Gauge' },
        body: {
          bn: 'বসতবাড়ির স্থায়ী চালের জন্য অন্তত ০.৩২মিমি–০.৩৬মিমি পুরুত্বের ঢেউটিন ব্যবহার করা উচিত। গুদাম বা ঝড়প্রবণ এলাকার জন্য ০.৪২মিমি বা তার বেশি পুরুত্বের রঙিন বা গ্যালভানাইজড শিট ভালো।',
          en: 'For permanent homes, opt for 0.32mm–0.36mm thickness. Warehouses and wind-exposed structures benefit from 0.42mm or thicker galvanized or color-coated sheets.',
        },
      },
      {
        heading: { bn: 'বান্ডিল ও ফিক্সিং টিপস', en: 'Bundle Check & Fastening' },
        body: {
          bn: 'প্রতি বান্ডিলে টিনের সংখ্যা (সাধারণত ১০ পিস) ও ফুট মাপ চালানের সাথে মিলিয়ে নিন। ফুটো বা মরিচা এড়াতে রাবার ওয়াশারযুক্ত স্ক্রু ব্যবহার করুন।',
          en: 'Verify exact piece count per bundle (typically 10 sheets) and foot length against your delivery challan. Always fasten using EPDM washer screws to prevent leaks.',
        },
      },
    ],
  },
  {
    id: 'water-pump-sizing',
    category: 'motor',
    categoryLabel: { bn: 'মোটর ও পাম্প', en: 'Pumps & Motors' },
    title: {
      bn: 'বাড়ির তলা অনুযায়ী সঠিক হর্সপাওয়ারের পানির পাম্প নির্বাচন',
      en: 'Choosing the right horsepower water pump for building height',
    },
    excerpt: {
      bn: '১ তলা থেকে ৬ তলা ভবনের জন্য কত HP মোটর উপযুক্ত এবং কেন সিরিয়াল নম্বর সংরক্ষণ জরুরি।',
      en: 'Match pump horsepower to floors and tank elevation, plus why saving serial numbers protects your warranty.',
    },
    readTime: { bn: '৪ মিনিট পড়া', en: '4 min read' },
    date: { bn: 'সেপ্টেম্বর ২০২৬', en: 'Sep 2026' },
    image: STOREFRONT_MEDIA.motor,
    sections: [
      {
        heading: { bn: 'উচ্চতা ও হর্সপাওয়ারের সম্পর্ক', en: 'Head Height vs. Horsepower' },
        body: {
          bn: '১–২ তলা বাড়ির জন্য ০.৫ HP বা ০.৭৫ HP মোটর যথেষ্ট। ৩–৪ তলার জন্য ১ HP এবং ৫–৬ তলা ভবনের ক্ষেত্রে ১.৫ HP–২ HP সেন্ট্রিফিউগাল পাম্প নির্বিঘ্নে পানি তুলতে পারে।',
          en: 'A 0.5–0.75 HP pump handles 1–2 story homes efficiently. Three to four stories typically need 1 HP, while 5–6 story buildings perform reliably with 1.5–2 HP centrifugal pumps.',
        },
      },
      {
        heading: { bn: 'ওয়ারেন্টি ও সিরিয়াল রেকর্ড', en: 'Warranty & Serial Verification' },
        body: {
          bn: 'মোটর কেনার সময় ইনভয়েসে সিরিয়াল নম্বর ও ওয়ারেন্টির মেয়াদ লেখা আছে কি না নিশ্চিত করুন। Tarif Enterprise প্রতিটি মোটরের সিরিয়াল নম্বর ডিজিটাল ইনভয়েসে সংরক্ষণ করে।',
          en: 'Confirm that your motor serial number and warranty duration are printed directly on the invoice. Tarif Enterprise records every serial number digitally at checkout.',
        },
      },
    ],
  },
];

export const PARTNER_BRANDS = [
  'BSRM Steel',
  'Shah Cement',
  'PHP Arabian Horse',
  'RFL uPVC',
  'Pedrollo Pump',
  'AKS Rebar',
  'Seven Rings Cement',
  'Gazi Pumps',
];
