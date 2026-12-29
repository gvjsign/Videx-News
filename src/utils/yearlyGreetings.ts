export interface YearlyGreeting {
  month: number; // 1 - 12
  day: number; // 1 - 31
  dateFormatted: string; // e.g. "Jan 1" or "December 25"
  title: string; // e.g. "Happy New Year" or "Merry Christmas"
  greeting: string; // Warm festive greeting message
  category: 'Major Holiday' | 'National Observance' | 'Global Day' | 'Cultural Celebration' | 'Daily Inspiration';
  icon: string; // Emoji or Lucide icon key
  themeColor: 'emerald' | 'amber' | 'rose' | 'indigo' | 'blue' | 'purple' | 'red' | 'cyan' | 'teal' | 'orange' | 'slate';
  bgGradient: string; // Tailwind background gradient class
  bgPattern?: string;
  isMajorHoliday?: boolean;
}

// Key predefined major yearly holidays & observances (Month 1-12, Day 1-31)
const SPECIAL_GREETINGS: Record<string, Partial<YearlyGreeting>> = {
  // JANUARY
  '1-1': {
    title: '🎉 Happy New Year!',
    greeting: 'Wishing you a joyful, healthy, and prosperous New Year filled with new milestones and peace!',
    category: 'Major Holiday',
    icon: '🎉',
    themeColor: 'purple',
    bgGradient: 'from-purple-600 via-indigo-600 to-blue-600',
    isMajorHoliday: true,
  },
  '1-12': {
    title: '🌟 National Youth Day',
    greeting: 'Celebrating the energy, ideals, and vision of the youth on Swami Vivekananda’s birth anniversary!',
    category: 'National Observance',
    icon: '🌟',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-orange-600 to-red-600',
    isMajorHoliday: true,
  },
  '1-15': {
    title: '🌾 Makar Sankranti & Army Day',
    greeting: 'Happy Makar Sankranti & Army Day! May your life harvest joy, sweetness, and patriotic pride.',
    category: 'Cultural Celebration',
    icon: '🌾',
    themeColor: 'amber',
    bgGradient: 'from-amber-600 via-yellow-600 to-orange-500',
    isMajorHoliday: true,
  },
  '1-26': {
    title: '🇮🇳 Happy Republic Day!',
    greeting: 'Honoring the Constitution of India. Celebrating democracy, freedom, and national sovereignty!',
    category: 'Major Holiday',
    icon: '🇮🇳',
    themeColor: 'orange',
    bgGradient: 'from-orange-600 via-blue-700 to-emerald-600',
    isMajorHoliday: true,
  },
  '1-30': {
    title: '🕊️ Martyrs’ Day (Shaheed Diwas)',
    greeting: 'Saluting the supreme sacrifices of our brave freedom fighters and Mahatma Gandhi.',
    category: 'National Observance',
    icon: '🕊️',
    themeColor: 'indigo',
    bgGradient: 'from-slate-700 via-zinc-800 to-slate-900',
  },

  // FEBRUARY
  '2-4': {
    title: '🎗️ World Cancer Day',
    greeting: 'Standing together to raise awareness, honor brave survivors, and support global health care.',
    category: 'Global Day',
    icon: '🎗️',
    themeColor: 'indigo',
    bgGradient: 'from-indigo-600 via-purple-600 to-blue-700',
  },
  '2-14': {
    title: '❤️ Happy Valentine’s Day',
    greeting: 'Spreading love, harmony, and warm togetherness to all our readers and citizen reporters!',
    category: 'Cultural Celebration',
    icon: '❤️',
    themeColor: 'rose',
    bgGradient: 'from-rose-600 via-pink-600 to-red-600',
    isMajorHoliday: true,
  },
  '2-21': {
    title: '🗣️ International Mother Language Day',
    greeting: 'Celebrating linguistic diversity, cultural heritage, and the beauty of local mother tongues.',
    category: 'Global Day',
    icon: '🗣️',
    themeColor: 'cyan',
    bgGradient: 'from-cyan-600 via-teal-600 to-emerald-600',
  },
  '2-28': {
    title: '🔬 National Science Day',
    greeting: 'Commemorating the Raman Effect. Celebrating scientific curiosity, innovation, and truth!',
    category: 'National Observance',
    icon: '🔬',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-indigo-600 to-purple-600',
    isMajorHoliday: true,
  },

  // MARCH
  '3-3': {
    title: '🐾 World Wildlife Day',
    greeting: 'Protecting wild fauna and flora to preserve Mother Earth’s precious natural ecosystems.',
    category: 'Global Day',
    icon: '🐾',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-teal-600 to-green-700',
  },
  '3-8': {
    title: '♀️ International Women’s Day',
    greeting: 'Happy Women’s Day! Honoring the strength, wisdom, and achievements of women around the world.',
    category: 'Major Holiday',
    icon: '👑',
    themeColor: 'purple',
    bgGradient: 'from-fuchsia-600 via-purple-600 to-rose-600',
    isMajorHoliday: true,
  },
  '3-20': {
    title: '🐦 International Day of Happiness',
    greeting: 'Happy Happiness Day & World Sparrow Day! Choose joy, spread smiles, and protect nature.',
    category: 'Global Day',
    icon: '🐦',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-yellow-500 to-orange-500',
  },
  '3-22': {
    title: '💧 World Water Day',
    greeting: 'Preserving every drop of water for a sustainable, healthy, and green future.',
    category: 'Global Day',
    icon: '💧',
    themeColor: 'blue',
    bgGradient: 'from-sky-600 via-blue-600 to-indigo-600',
  },
  '3-23': {
    title: '⚡ Shaheed Diwas (Bhagat Singh Day)',
    greeting: 'Saluting Bhagat Singh, Sukhdev, and Rajguru for their ultimate sacrifice for India’s freedom.',
    category: 'National Observance',
    icon: '⚡',
    themeColor: 'red',
    bgGradient: 'from-red-700 via-orange-700 to-zinc-900',
  },

  // APRIL
  '4-7': {
    title: '🩺 World Health Day',
    greeting: 'Happy World Health Day! Prioritizing wellness, physical health, and quality medical care for all.',
    category: 'Global Day',
    icon: '🩺',
    themeColor: 'teal',
    bgGradient: 'from-teal-600 via-emerald-600 to-cyan-600',
    isMajorHoliday: true,
  },
  '4-14': {
    title: '📜 Dr. B.R. Ambedkar Jayanti',
    greeting: 'Honoring the architect of the Indian Constitution. Equality, liberty, and fraternity for all.',
    category: 'National Observance',
    icon: '📜',
    themeColor: 'blue',
    bgGradient: 'from-blue-700 via-indigo-800 to-slate-900',
    isMajorHoliday: true,
  },
  '4-22': {
    title: '🌍 Earth Day',
    greeting: 'Happy Earth Day! Invest in our planet, reduce waste, and safeguard nature for generations to come.',
    category: 'Major Holiday',
    icon: '🌍',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-teal-600 to-blue-600',
    isMajorHoliday: true,
  },
  '4-24': {
    title: '🏛️ National Panchayati Raj Day',
    greeting: 'Celebrating grassroots democracy, local governance, and empowered rural communities.',
    category: 'National Observance',
    icon: '🏛️',
    themeColor: 'amber',
    bgGradient: 'from-amber-600 via-orange-600 to-yellow-600',
  },

  // MAY
  '5-1': {
    title: '🛠️ Happy Labour Day!',
    greeting: 'Saluting the hard work, sweat, and dedication of all workers and laborers who build society.',
    category: 'Major Holiday',
    icon: '🛠️',
    themeColor: 'red',
    bgGradient: 'from-red-600 via-orange-600 to-amber-600',
    isMajorHoliday: true,
  },
  '5-8': {
    title: '🩸 World Red Cross Day',
    greeting: 'Recognizing humanity, selfless service, and emergency relief workers globally.',
    category: 'Global Day',
    icon: '🩸',
    themeColor: 'rose',
    bgGradient: 'from-rose-600 via-red-600 to-rose-700',
  },
  '5-11': {
    title: '🚀 National Technology Day',
    greeting: 'Celebrating Indian technological achievements, scientific breakthroughs, and innovation.',
    category: 'National Observance',
    icon: '🚀',
    themeColor: 'indigo',
    bgGradient: 'from-indigo-600 via-purple-600 to-blue-600',
    isMajorHoliday: true,
  },
  '5-21': {
    title: '🕊️ Anti-Terrorism Day',
    greeting: 'Promoting peace, harmony, and national solidarity against violence and extremism.',
    category: 'National Observance',
    icon: '🕊️',
    themeColor: 'slate',
    bgGradient: 'from-slate-700 via-zinc-800 to-neutral-900',
  },
  '5-31': {
    title: '🚭 World No-Tobacco Day',
    greeting: 'Choosing health over smoke. Protect your lungs, family, and clean air environment.',
    category: 'Global Day',
    icon: '🚭',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-teal-700 to-green-800',
  },

  // JUNE
  '6-5': {
    title: '🌱 World Environment Day',
    greeting: 'Happy World Environment Day! Plant trees, prevent pollution, and nurture Mother Earth.',
    category: 'Major Holiday',
    icon: '🌱',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-green-600 to-teal-600',
    isMajorHoliday: true,
  },
  '6-14': {
    title: '🩸 World Blood Donor Day',
    greeting: 'Donate blood, save lives! Thanking voluntary blood donors for their life-giving gifts.',
    category: 'Global Day',
    icon: '❤️',
    themeColor: 'red',
    bgGradient: 'from-red-600 via-rose-600 to-pink-600',
  },
  '6-21': {
    title: '🧘 International Day of Yoga',
    greeting: 'Happy Yoga Day & World Music Day! Harmony for mind, body, soul, and universal music.',
    category: 'Major Holiday',
    icon: '🧘',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-yellow-600 to-orange-500',
    isMajorHoliday: true,
  },
  '6-29': {
    title: '📊 National Statistics Day',
    greeting: 'Honoring Prof. P.C. Mahalanobis. Data-driven insights for national progress and planning.',
    category: 'National Observance',
    icon: '📊',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-sky-600 to-indigo-600',
  },

  // JULY
  '7-1': {
    title: '🩺 National Doctors’ Day & CA Day',
    greeting: 'Saluting our lifesavers on Doctors’ Day and financial guardians on Chartered Accountants Day!',
    category: 'National Observance',
    icon: '🩺',
    themeColor: 'teal',
    bgGradient: 'from-teal-600 via-cyan-600 to-blue-600',
    isMajorHoliday: true,
  },
  '7-4': {
    title: '🎆 International Liberty Day',
    greeting: 'Celebrating freedom, civil rights, and democratic independence across communities.',
    category: 'Global Day',
    icon: '🎆',
    themeColor: 'indigo',
    bgGradient: 'from-blue-600 via-indigo-600 to-red-600',
  },
  '7-11': {
    title: '👨‍👩‍👧‍👦 World Population Day',
    greeting: 'Focusing on sustainable development, gender equality, and reproductive healthcare rights.',
    category: 'Global Day',
    icon: '👨‍👩‍👧‍👦',
    themeColor: 'cyan',
    bgGradient: 'from-cyan-600 via-blue-600 to-teal-600',
  },
  '7-26': {
    title: '🎖️ Kargil Vijay Diwas',
    greeting: 'Remembering the valor and supreme sacrifice of our armed forces in protecting the nation.',
    category: 'National Observance',
    icon: '🎖️',
    themeColor: 'amber',
    bgGradient: 'from-amber-600 via-orange-600 to-red-700',
    isMajorHoliday: true,
  },

  // AUGUST
  '8-7': {
    title: '🧵 National Handloom Day',
    greeting: 'Honoring India’s master weavers, artisanal heritage, and sustainable handloom textiles.',
    category: 'National Observance',
    icon: '🧵',
    themeColor: 'purple',
    bgGradient: 'from-purple-600 via-pink-600 to-amber-600',
  },
  '8-12': {
    title: '🐘 International Youth Day & Elephant Day',
    greeting: 'Empowering young leaders and protecting majestic wildlife for a balanced planet.',
    category: 'Global Day',
    icon: '🐘',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-teal-600 to-indigo-600',
  },
  '8-15': {
    title: '🇮🇳 Happy Independence Day!',
    greeting: 'Happy 80th Independence Day! Celebrating 8 Decades of Indian freedom, pride, and progress.',
    category: 'Major Holiday',
    icon: '🇮🇳',
    themeColor: 'orange',
    bgGradient: 'from-orange-600 via-white/20 via-blue-600 to-emerald-600',
    isMajorHoliday: true,
  },
  '8-29': {
    title: '🏑 National Sports Day',
    greeting: 'Remembering hockey wizard Major Dhyan Chand. Celebrating fitness, sportsmanship, and grit!',
    category: 'National Observance',
    icon: '🏑',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-yellow-600 to-green-600',
    isMajorHoliday: true,
  },

  // SEPTEMBER
  '9-5': {
    title: '📚 Happy Teachers’ Day!',
    greeting: 'Honoring Dr. S. Radhakrishnan and all dedicated teachers who inspire and shape our future.',
    category: 'Major Holiday',
    icon: '📚',
    themeColor: 'indigo',
    bgGradient: 'from-indigo-600 via-purple-600 to-blue-600',
    isMajorHoliday: true,
  },
  '9-8': {
    title: '📖 International Literacy Day',
    greeting: 'Promoting education, digital literacy, and the power of reading for every individual.',
    category: 'Global Day',
    icon: '📖',
    themeColor: 'cyan',
    bgGradient: 'from-sky-600 via-cyan-600 to-teal-600',
  },
  '9-15': {
    title: '📐 Happy Engineers’ Day!',
    greeting: 'Honoring Sir M. Visvesvaraya. Celebrating innovation, engineering marvels, and builders.',
    category: 'National Observance',
    icon: '📐',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-indigo-600 to-slate-800',
    isMajorHoliday: true,
  },
  '9-16': {
    title: '🛡️ World Ozone Day',
    greeting: 'Protecting the ozone layer to shield life on Earth from harmful ultraviolet radiation.',
    category: 'Global Day',
    icon: '🛡️',
    themeColor: 'cyan',
    bgGradient: 'from-blue-600 via-cyan-600 to-teal-600',
  },
  '9-27': {
    title: '✈️ World Tourism Day',
    greeting: 'Exploring diverse cultures, destinations, and sustainable global travel experiences.',
    category: 'Global Day',
    icon: '✈️',
    themeColor: 'teal',
    bgGradient: 'from-teal-600 via-emerald-600 to-sky-600',
  },

  // OCTOBER
  '10-2': {
    title: '🕊️ Gandhi Jayanti & Lal Bahadur Shastri Jayanti',
    greeting: 'Happy Gandhi Jayanti! Truth, non-violence, and simplicity illuminate the path of progress.',
    category: 'Major Holiday',
    icon: '🕊️',
    themeColor: 'amber',
    bgGradient: 'from-amber-600 via-orange-600 to-emerald-600',
    isMajorHoliday: true,
  },
  '10-8': {
    title: '✈️ Indian Air Force Day',
    greeting: 'Saluting the courage, valor, and guardian wings of the Indian Air Force in the skies.',
    category: 'National Observance',
    icon: '✈️',
    themeColor: 'indigo',
    bgGradient: 'from-sky-600 via-blue-700 to-indigo-900',
    isMajorHoliday: true,
  },
  '10-16': {
    title: '🌾 World Food Day',
    greeting: 'Happy World Food Day! Ensuring food security, zero hunger, and healthy nutrition for all.',
    category: 'Global Day',
    icon: '🌾',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-orange-500 to-yellow-600',
  },
  '10-24': {
    title: '🌐 United Nations Day',
    greeting: 'Promoting global peace, international cooperation, and human rights through the UN.',
    category: 'Global Day',
    icon: '🌐',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-indigo-600 to-cyan-600',
  },
  '10-31': {
    title: '🎃 National Unity Day & Halloween',
    greeting: 'Happy Rashtriya Ekta Diwas (Sardar Patel) & Halloween! Celebrate unity, strength, and joy!',
    category: 'Cultural Celebration',
    icon: '🎃',
    themeColor: 'amber',
    bgGradient: 'from-orange-600 via-amber-600 to-purple-700',
    isMajorHoliday: true,
  },

  // NOVEMBER
  '11-7': {
    title: '🔬 National Cancer Awareness & C.V. Raman Jayanti',
    greeting: 'Promoting healthcare awareness and honoring Nobel Laureate Sir C.V. Raman on his birth anniversary.',
    category: 'National Observance',
    icon: '🔬',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-indigo-600 to-purple-600',
  },
  '11-11': {
    title: '📖 National Education Day',
    greeting: 'Honoring Maulana Abul Kalam Azad. Education is the foundation of a progressive nation.',
    category: 'National Observance',
    icon: '📖',
    themeColor: 'indigo',
    bgGradient: 'from-indigo-600 via-blue-600 to-purple-600',
  },
  '11-14': {
    title: '👶 Happy Children’s Day!',
    greeting: 'Happy Children’s Day (Pt. Nehru Jayanti)! Nurturing innocence, smiles, and bright young futures.',
    category: 'Major Holiday',
    icon: '🎈',
    themeColor: 'rose',
    bgGradient: 'from-pink-500 via-rose-500 to-purple-600',
    isMajorHoliday: true,
  },
  '11-26': {
    title: '⚖️ Constitution Day (Samvidhan Diwas)',
    greeting: 'Commemorating the adoption of the Constitution of India. Justice, liberty, equality, and dignity.',
    category: 'National Observance',
    icon: '⚖️',
    themeColor: 'blue',
    bgGradient: 'from-blue-700 via-indigo-800 to-slate-900',
    isMajorHoliday: true,
  },

  // DECEMBER
  '12-1': {
    title: '🎗️ World AIDS Day',
    greeting: 'Global solidarity, health awareness, and supporting affected communities with care.',
    category: 'Global Day',
    icon: '🎗️',
    themeColor: 'red',
    bgGradient: 'from-red-600 via-rose-600 to-pink-600',
  },
  '12-4': {
    title: '⚓ Indian Navy Day',
    greeting: 'Saluting the brave guardians of our seas and maritime borders on Indian Navy Day!',
    category: 'National Observance',
    icon: '⚓',
    themeColor: 'blue',
    bgGradient: 'from-blue-700 via-sky-800 to-indigo-900',
    isMajorHoliday: true,
  },
  '12-10': {
    title: '🕊️ Human Rights Day',
    greeting: 'Dignity, freedom, and justice for all human beings across every nation and community.',
    category: 'Global Day',
    icon: '🕊️',
    themeColor: 'cyan',
    bgGradient: 'from-cyan-600 via-blue-600 to-indigo-600',
  },
  '12-22': {
    title: '📐 National Mathematics Day',
    greeting: 'Commemorating Srinivasa Ramanujan. Celebrating the power, magic, and beauty of numbers!',
    category: 'National Observance',
    icon: '📐',
    themeColor: 'purple',
    bgGradient: 'from-purple-600 via-indigo-600 to-blue-600',
  },
  '12-23': {
    title: '🌾 National Farmers’ Day (Kisan Diwas)',
    greeting: 'Saluting Chaudhary Charan Singh and all farmers who feed the nation with unyielding toil.',
    category: 'National Observance',
    icon: '🌾',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-green-600 to-teal-600',
    isMajorHoliday: true,
  },
  '12-25': {
    title: '🎄 Merry Christmas!',
    greeting: 'Wishing you a joyful, magical Christmas filled with love, warmth, and festive cheer!',
    category: 'Major Holiday',
    icon: '🎄',
    themeColor: 'red',
    bgGradient: 'from-red-600 via-emerald-700 to-red-800',
    isMajorHoliday: true,
  },
  '12-31': {
    title: '🎆 Happy New Year’s Eve!',
    greeting: 'Ringing out the old, welcoming the new! Celebrating memories and embracing new beginnings.',
    category: 'Major Holiday',
    icon: '🎆',
    themeColor: 'purple',
    bgGradient: 'from-indigo-700 via-purple-700 to-pink-600',
    isMajorHoliday: true,
  },
};

// Month names helper
const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

// Fallback thematic daily titles and themes for days without specific hardcoded holidays
const DAILY_THEMATIC_CYCLES: Array<{
  titlePrefix: string;
  greetingMessage: string;
  category: YearlyGreeting['category'];
  icon: string;
  themeColor: YearlyGreeting['themeColor'];
  bgGradient: string;
}> = [
  {
    titlePrefix: '✨ Day of Truth & Journalism',
    greetingMessage: 'Empowering ground reporters and citizen journalism across every district.',
    category: 'Daily Inspiration',
    icon: '✨',
    themeColor: 'blue',
    bgGradient: 'from-blue-600 via-indigo-600 to-purple-600',
  },
  {
    titlePrefix: '🌱 District Growth & Renewal',
    greetingMessage: 'Celebrating community progress, hyper-local development, and green energy.',
    category: 'Daily Inspiration',
    icon: '🌱',
    themeColor: 'emerald',
    bgGradient: 'from-emerald-600 via-teal-600 to-green-700',
  },
  {
    titlePrefix: '🌞 Sunshine & Good Health Day',
    greetingMessage: 'Stay active, well-informed, and positive with ground updates from your district.',
    category: 'Daily Inspiration',
    icon: '🌞',
    themeColor: 'amber',
    bgGradient: 'from-amber-500 via-orange-500 to-yellow-600',
  },
  {
    titlePrefix: '🤝 Community Unity Day',
    greetingMessage: 'Connecting citizens, local leaders, and reporters for a harmonious society.',
    category: 'Daily Inspiration',
    icon: '🤝',
    themeColor: 'cyan',
    bgGradient: 'from-cyan-600 via-sky-600 to-blue-600',
  },
  {
    titlePrefix: '💡 Knowledge & Innovation Day',
    greetingMessage: 'Fostering curious minds, digital access, and technological growth.',
    category: 'Daily Inspiration',
    icon: '💡',
    themeColor: 'purple',
    bgGradient: 'from-purple-600 via-indigo-600 to-blue-600',
  },
  {
    titlePrefix: '🕊️ Peace & Harmony Observance',
    greetingMessage: 'Promoting peace, civic harmony, and peaceful dialogue across towns and villages.',
    category: 'Daily Inspiration',
    icon: '🕊️',
    themeColor: 'teal',
    bgGradient: 'from-teal-600 via-emerald-600 to-sky-600',
  },
  {
    titlePrefix: '🎨 Cultural Arts & Heritage Day',
    greetingMessage: 'Honoring regional art, music, storytelling, and rich cultural traditions.',
    category: 'Cultural Celebration',
    icon: '🎨',
    themeColor: 'rose',
    bgGradient: 'from-rose-600 via-pink-600 to-purple-600',
  },
  {
    titlePrefix: '🏆 Citizen Excellence & Pride',
    greetingMessage: 'Recognizing everyday heroes making a real difference in their local neighborhoods.',
    category: 'Daily Inspiration',
    icon: '🏆',
    themeColor: 'indigo',
    bgGradient: 'from-indigo-600 via-blue-700 to-slate-800',
  },
];

/**
 * Returns a complete 365-day greeting object for a given month (1-12) and day (1-31).
 */
export function getGreetingForMonthAndDay(month: number, day: number): YearlyGreeting {
  const m = Math.max(1, Math.min(12, month));
  const d = Math.max(1, Math.min(31, day));
  const key = `${m}-${d}`;
  const monthName = MONTH_NAMES[m - 1];
  const dateFormatted = `${monthName} ${d}`;

  // Check if there is a special predefined greeting
  if (SPECIAL_GREETINGS[key]) {
    const spec = SPECIAL_GREETINGS[key];
    return {
      month: m,
      day: d,
      dateFormatted,
      title: spec.title?.replace(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}]/gu, '').trim() || `${dateFormatted} Greetings`,
      greeting: spec.greeting || `Warmest wishes on ${dateFormatted}!`,
      category: spec.category || 'Major Holiday',
      icon: spec.icon || '🎉',
      themeColor: spec.themeColor || 'blue',
      bgGradient: spec.bgGradient || 'from-blue-600 via-indigo-600 to-purple-600',
      isMajorHoliday: spec.isMajorHoliday ?? true,
    };
  }

  // Deterministic calculation for all other days in 365-day calendar
  const dayOfYearIndex = ((m - 1) * 31 + d) % DAILY_THEMATIC_CYCLES.length;
  const theme = DAILY_THEMATIC_CYCLES[dayOfYearIndex];

  return {
    month: m,
    day: d,
    dateFormatted,
    title: `${dateFormatted} - ${theme.titlePrefix.replace(/[\u{1F300}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{1F900}-\u{1F9FF}\u{1F1E6}-\u{1F1FF}]/gu, '').trim()}`,
    greeting: `Happy ${dateFormatted}! ${theme.greetingMessage}`,
    category: theme.category,
    icon: theme.icon,
    themeColor: theme.themeColor,
    bgGradient: theme.bgGradient,
    isMajorHoliday: false,
  };
}

/**
 * Get greeting for current system date or specified Date object.
 */
export function getGreetingForDate(date?: Date | string | null): YearlyGreeting {
  let targetDate = new Date();
  if (date) {
    const parsed = new Date(date);
    if (!isNaN(parsed.getTime())) {
      targetDate = parsed;
    }
  }

  const month = targetDate.getMonth() + 1; // 1-12
  const day = targetDate.getDate(); // 1-31
  return getGreetingForMonthAndDay(month, day);
}

/**
 * Returns a list of all 365 days greetings for calendar browsing.
 */
export function getAll365Greetings(): YearlyGreeting[] {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const list: YearlyGreeting[] = [];

  for (let m = 1; m <= 12; m++) {
    const maxDays = daysInMonth[m - 1];
    for (let d = 1; d <= maxDays; d++) {
      list.push(getGreetingForMonthAndDay(m, d));
    }
  }

  return list;
}

/**
 * Search greetings across 365 days by title, date, or category.
 */
export function searchGreetings(query: string): YearlyGreeting[] {
  const q = query.toLowerCase().trim();
  if (!q) return getAll365Greetings();

  return getAll365Greetings().filter(
    (g) =>
      g.title.toLowerCase().includes(q) ||
      g.greeting.toLowerCase().includes(q) ||
      g.dateFormatted.toLowerCase().includes(q) ||
      g.category.toLowerCase().includes(q)
  );
}

/**
 * Returns popular featured major holidays for instant 1-click previewing in intro displays.
 */
export function getMajorHolidayHighlights(): Array<{ label: string; month: number; day: number; icon: string }> {
  return [
    { label: 'New Year', month: 1, day: 1, icon: '' },
    { label: 'Republic Day', month: 1, day: 26, icon: '' },
    { label: "Women's Day", month: 3, day: 8, icon: '' },
    { label: 'Labour Day', month: 5, day: 1, icon: '' },
    { label: 'Environment Day', month: 6, day: 5, icon: '' },
    { label: 'Yoga Day', month: 6, day: 21, icon: '' },
    { label: 'Doctors Day', month: 7, day: 1, icon: '' },
    { label: 'Independence Day', month: 8, day: 15, icon: '' },
    { label: "Teachers' Day", month: 9, day: 5, icon: '' },
    { label: 'Gandhi Jayanti', month: 10, day: 2, icon: '' },
    { label: "Children's Day", month: 11, day: 14, icon: '' },
    { label: 'Christmas', month: 12, day: 25, icon: '' },
    { label: "New Year's Eve", month: 12, day: 31, icon: '' },
  ];
}

