import type { DetectedLanguage, LanguageOption, TextDirection } from '../types';

export interface LanguageMeta {
  code: LanguageOption;
  label: string;
  nativeLabel: string;
  dir: TextDirection;
}

export const LANGUAGE_OPTIONS: LanguageMeta[] = [
  { code: 'auto', label: 'Auto Detect', nativeLabel: 'Auto Detect', dir: 'ltr' },
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'ps', label: 'Pashto', nativeLabel: 'پښتو', dir: 'rtl' },
  { code: 'ur', label: 'Urdu', nativeLabel: 'اردو', dir: 'rtl' },
  { code: 'fa', label: 'Persian / Farsi', nativeLabel: 'فارسی', dir: 'rtl' },
];

export function isRtlLanguage(lang: LanguageOption | DetectedLanguage): boolean {
  return lang === 'ps' || lang === 'ur' || lang === 'fa';
}

export function getDirectionForOption(lang: LanguageOption): TextDirection {
  return isRtlLanguage(lang) ? 'rtl' : 'ltr';
}

export function detectTextLanguage(text: string): {
  language: DetectedLanguage;
  dir: TextDirection;
} {
  const sample = text.trim();
  if (!sample) return { language: 'en', dir: 'ltr' };

  const arabicScriptMatches = sample.match(/[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g);
  if (!arabicScriptMatches || arabicScriptMatches.length === 0) {
    return { language: 'en', dir: 'ltr' };
  }

  // Pashto-distinct characters: ښ ږ ځ څ ړ ڼ ټ ډ ې ۍ ؤ
  if (/[ښږځڅړڼټډېۍ]/.test(sample)) {
    return { language: 'ps', dir: 'rtl' };
  }

  // Urdu-distinct characters: ے ڑ ں ٹ ڈ ھ
  if (/[ےڑںٹڈھ]/.test(sample)) {
    return { language: 'ur', dir: 'rtl' };
  }

  // Common Persian keywords / morphology
  if (/\b(است|هست|میکنم|می‌کنم|برای|چطور|چیست|سلام|شما|ایران|افغانستان|فارسی|کتاب|لطفا|لطفاً)\b/.test(sample)) {
    return { language: 'fa', dir: 'rtl' };
  }

  // Common Pashto words written without distinct letters
  if (/\b(او|په|کې|دا|دی|یم|موږ|تاسو|سلام|مننه|ښه)\b/.test(sample)) {
    return { language: 'ps', dir: 'rtl' };
  }

  return { language: 'fa', dir: 'rtl' };
}

export function getUiStrings(lang: LanguageOption) {
  switch (lang) {
    case 'ps':
      return {
        dir: 'rtl' as TextDirection,
        greeting: 'سلام! زه WALIULLAH AI یم.',
        subtitle: 'نن څنګه مرسته کولی شم؟',
        placeholder: 'هر څه وپوښتئ یا فایل ضمیمه کړئ...',
        newChat: 'نوې خبرې',
        searchChats: 'پخوانۍ خبرې ولټوئ',
        explore: 'د AI ځانګړتیاوې',
        settings: 'تنظیمات',
        help: 'د مرستې مرکز',
        about: 'د WALIULLAH AI په اړه',
        profile: 'پروفایل',
        stop: 'ودروئ',
        send: 'لېږل',
        copy: 'کاپي',
        copied: 'کاپي شو',
        regenerate: 'بیا جوړول',
        prompts: [
          { label: 'یو څه تشریح کړئ', text: 'مصنوعي ځیرکتیا (AI) په ساده پښتو ژبه تشریح کړئ.' },
          { label: 'یو څه ولیکئ', text: 'د دندې لپاره یو مسلکي رسمي برېښنالیک ولیکئ.' },
          { label: 'د کوډینګ مرسته', text: 'د HTML او CSS په مرسته یو ساده ګرځنده ویب پاڼه جوړه کړئ.' },
          { label: 'ژباړه وکړئ', text: 'دا جمله انګلیسي او اردو ته وژباړئ: علم رڼا ده.' },
          { label: 'نوي څه زده کړئ', text: 'د مبایل په مرسته د پروګرامینګ زده کولو غوره لار کومه ده؟' },
        ],
      };
    case 'ur':
      return {
        dir: 'rtl' as TextDirection,
        greeting: 'سلام! میں WALIULLAH AI ہوں۔',
        subtitle: 'آج میں آپ کی کیا مدد کر سکتا ہوں؟',
        placeholder: 'کچھ بھی پوچھیں یا تصویر/فائل منسلک کریں...',
        newChat: 'نئی چیٹ',
        searchChats: 'پرانی چیٹس تلاش کریں',
        explore: 'AI خصوصیات',
        settings: 'ترتیبات',
        help: 'مدد کا مرکز',
        about: 'WALIULLAH AI کے بارے میں',
        profile: 'پروفائل',
        stop: 'روکیں',
        send: 'بھیجیں',
        copy: 'کاپی',
        copied: 'کاپی ہو گیا',
        regenerate: 'دوبارہ بنائیں',
        prompts: [
          { label: 'کوئی بات سمجھائیں', text: 'مصنوعی ذہانت آسان اردو میں مثال کے ساتھ سمجھائیں۔' },
          { label: 'کچھ لکھیں', text: 'ایک پیشہ ورانہ کاروباری ای میل کا مسودہ تیار کریں۔' },
          { label: 'کوڈنگ میں مدد', text: 'جاوا اسکرپٹ میں ایک سادہ کیلکولیٹر بنانے کا کوڈ لکھیں۔' },
          { label: 'ترجمہ کریں', text: 'اس جملے کا پشتو اور انگریزی میں ترجمہ کریں: محنت کامیابی کی کنجی ہے۔' },
          { label: 'کچھ نیا سیکھیں', text: 'موبائل فون سے ویب ڈویلپمنٹ سیکھنے کا مرحلہ وار منصوبہ دیں۔' },
        ],
      };
    case 'fa':
      return {
        dir: 'rtl' as TextDirection,
        greeting: 'سلام! من WALIULLAH AI هستم.',
        subtitle: 'امروز چطور می‌توانم کمکتان کنم؟',
        placeholder: 'هر سؤالی بپرسید یا فایل پیوست کنید...',
        newChat: 'گفتگوی جدید',
        searchChats: 'جستجو در گفتگوها',
        explore: 'قابلیت‌های هوش مصنوعی',
        settings: 'تنظیمات',
        help: 'مرکز راهنما',
        about: 'درباره WALIULLAH AI',
        profile: 'حساب کاربری',
        stop: 'توقف',
        send: 'ارسال',
        copy: 'کپی',
        copied: 'کپی شد',
        regenerate: 'تولید دوباره',
        prompts: [
          { label: 'موضوعی را توضیح بده', text: 'هوش مصنوعی را با زبان ساده و مثال کاربردی به فارسی توضیح بده.' },
          { label: 'چیزی بنویس', text: 'یک ایمیل حرفه‌ای برای معرفی خود و درخواست همکاری بنویس.' },
          { label: 'کمک در برنامه‌نویسی', text: 'یک صفحه وب واکنش‌گرا با HTML و CSS برای نمایش نمونه کار بساز.' },
          { label: 'ترجمه کن', text: 'این جمله را به انگلیسی و پشتو ترجمه کن: دانش قدرت است.' },
          { label: 'چیز تازه‌ای یاد بگیر', text: 'یک برنامه یادگیری ۳۰ روزه برای شروع برنامه‌نویسی با موبایل بده.' },
        ],
      };
    default:
      return {
        dir: 'ltr' as TextDirection,
        greeting: "Hello! I'm WALIULLAH AI.",
        subtitle: 'How can I help you today?',
        placeholder: 'Message WALIULLAH AI or attach an image/file...',
        newChat: 'New Chat',
        searchChats: 'Search Chats',
        explore: 'Explore AI Features',
        settings: 'Settings',
        help: 'Help Center',
        about: 'About WALIULLAH AI',
        profile: 'Profile',
        stop: 'Stop',
        send: 'Send',
        copy: 'Copy',
        copied: 'Copied',
        regenerate: 'Regenerate',
        prompts: [
          { label: 'Explain something', text: 'Explain how artificial intelligence learns in simple terms with an example.' },
          { label: 'Write something', text: 'Write a clear, professional email introducing my new mobile app project.' },
          { label: 'Help with coding', text: 'Build a clean responsive login form using HTML, CSS, and JavaScript.' },
          { label: 'Translate a language', text: 'Translate "Knowledge builds the future" into Pashto, Urdu, and Persian.' },
          { label: 'Learn something new', text: 'Create a 7-day beginner roadmap to learn Python from an Android phone.' },
        ],
      };
  }
}
