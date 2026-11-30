/**
 * Extra interface copy for the "Signal Graph" concept (hero, graph readouts, terminal, hints).
 * Wording only: every fact still comes from profile.ts / ui.ts.
 */
import type { Lang } from '../core/lang';

const en = {
  hero: {
    computes: 'computed(() => role)',
    slogan: 'Zero zones. All signal.',
    fire: 'Click anywhere to fire a signal',
    fireTouch: 'Tap anywhere to fire a signal',
    scroll: 'Scroll',
    inspector: 'signal graph · live',
    zone: 'zone.js',
    cd: 'change detection',
    cdValue: 'signals only',
    nodes: 'nodes',
    rerendered: 're-rendered',
    lastPulse: 'last pulse',
    idle: 'idle',
  },
  sections: {
    stats: 'readonly stats',
    work: 'project nodes',
    how: 'dependency chain',
    effect: 'effect()',
    effectTitle: 'One effect, every fact in sync',
    effectLead: 'Scroll the code. The right side re-renders only the line that changed, the way a signal would.',
    rendered: 'rendered output',
  },
  skills: {
    hint: 'Hover a skill to trace its dependency edge.',
    root: 'skills',
  },
  experience: {
    wire: 'Scroll to push the signal down the wire.',
  },
  contact: {
    form: 'form',
    inbox: 'inbox',
  },
  terminal: {
    hint: 'Press ~ for a terminal',
    open: 'Open terminal',
    title: 'zone-less terminal',
    close: 'Close terminal',
    welcome: 'zone-less shell, type "help" to list commands. Esc closes.',
    inputLabel: 'Terminal command',
    notFound: 'command not found: {cmd}. Try "help".',
    help: [
      ['help', 'list commands'],
      ['whoami', 'who is behind this graph'],
      ['projects', 'list all 9 projects'],
      ['skills', 'core skills'],
      ['experience', 'work history'],
      ['contact', 'how to reach me'],
      ['open <page>', 'go to work | experience | skills | about | contact'],
      ['cv', 'download the CV'],
      ['lang ar|en', 'switch language'],
      ['theme dark|light', 'switch theme'],
      ['zone', 'check for zone.js'],
      ['hire', 'the shortest path to an offer'],
      ['clear', 'clear the screen'],
      ['exit', 'close the terminal'],
    ],
    zone: 'zone.js: not found ✓  (change detection: signals only)',
    hire: 'Opening the contact page… available immediately, remote.',
    cv: 'Downloading Mohamed_Alaa_Frontend_Developer_CV.pdf…',
    sudo: 'Nice try. No root here, just signals.',
    opening: 'Opening {page}…',
  },
};

export type SgStrings = typeof en;

const ar: SgStrings = {
  hero: {
    computes: 'computed(() => role)',
    slogan: 'بلا Zone.js. كل شيء Signals.',
    fire: 'اضغط في أي مكان لإطلاق signal',
    fireTouch: 'المس أي مكان لإطلاق signal',
    scroll: 'مرّر',
    inspector: 'رسم الـ signals · مباشر',
    zone: 'zone.js',
    cd: 'اكتشاف التغييرات',
    cdValue: 'Signals فقط',
    nodes: 'العُقد',
    rerendered: 'أُعيد رسمها',
    lastPulse: 'آخر نبضة',
    idle: 'خامل',
  },
  sections: {
    stats: 'إحصاءات ثابتة',
    work: 'عُقد المشاريع',
    how: 'سلسلة الاعتماديات',
    effect: 'effect()',
    effectTitle: 'effect واحد، وكل المعلومات متزامنة',
    effectLead: 'مرّر الكود. الجهة الأخرى تعيد رسم السطر الذي تغيّر فقط، كما تفعل الـ signal.',
    rendered: 'الناتج المعروض',
  },
  skills: {
    hint: 'مرّر المؤشر فوق مهارة لتتبّع خط اعتمادها.',
    root: 'المهارات',
  },
  experience: {
    wire: 'مرّر للأسفل لتدفع الـ signal عبر السلك.',
  },
  contact: {
    form: 'النموذج',
    inbox: 'البريد',
  },
  terminal: {
    hint: 'اضغط ~ لفتح الطرفية',
    open: 'افتح الطرفية',
    title: 'طرفية zone-less',
    close: 'أغلق الطرفية',
    welcome: 'طرفية zone-less، اكتب "help" أو "مساعدة" لعرض الأوامر. Esc للإغلاق.',
    inputLabel: 'أمر الطرفية',
    notFound: 'الأمر غير موجود: {cmd}. جرّب "مساعدة".',
    help: [
      ['help / مساعدة', 'عرض الأوامر'],
      ['whoami / من', 'من وراء هذا الرسم'],
      ['projects / مشاريع', 'عرض المشاريع التسعة'],
      ['skills / مهارات', 'المهارات الأساسية'],
      ['experience / خبرات', 'سجل العمل'],
      ['contact / تواصل', 'طرق التواصل'],
      ['open <page>', 'الانتقال إلى work | experience | skills | about | contact'],
      ['cv', 'تنزيل السيرة الذاتية'],
      ['lang ar|en', 'تغيير اللغة'],
      ['theme dark|light', 'تغيير المظهر'],
      ['zone', 'البحث عن zone.js'],
      ['hire / وظفني', 'أقصر طريق إلى عرض عمل'],
      ['clear / مسح', 'مسح الشاشة'],
      ['exit / خروج', 'إغلاق الطرفية'],
    ],
    zone: 'zone.js: غير موجود ✓  (اكتشاف التغييرات: Signals فقط)',
    hire: 'جارٍ فتح صفحة التواصل… متاح فورًا، عن بُعد.',
    cv: 'جارٍ تنزيل Mohamed_Alaa_Frontend_Developer_CV.pdf…',
    sudo: 'محاولة لطيفة. لا يوجد root هنا، فقط signals.',
    opening: 'جارٍ فتح {page}…',
  },
};

export const SG: Readonly<Record<Lang, SgStrings>> = { en, ar };
