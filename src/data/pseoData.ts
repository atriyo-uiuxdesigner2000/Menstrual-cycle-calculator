import { FaqItem, RouteSeoConfig } from '../types/cycle';

export const CYCLE_PSEO_LENGTHS: number[] = Array.from(
  { length: 20 },
  (_, idx) => 21 + idx
); // 21 to 40 days

export function getCycleClassification(days: number): {
  label: string;
  summary: string;
} {
  if (days <= 24) {
    return {
      label: 'Shorter-than-average cycle',
      summary:
        'Cycles between 21 and 24 days are at the shorter end of the typical adult range (21–35 days), meaning ovulation happens earlier in the cycle—sometimes before or shortly after menstrual bleeding ends.',
    };
  }
  if (days <= 30) {
    return {
      label: 'Standard-range menstrual cycle',
      summary:
        'Cycles between 25 and 30 days sit squarely inside the most common clinical range, with a predictable follicular phase leading up to mid-cycle ovulation.',
    };
  }
  if (days <= 35) {
    return {
      label: 'Longer typical cycle',
      summary:
        'Cycles between 31 and 35 days remain within the normal adult range, featuring a longer pre-ovulatory follicular phase while the post-ovulation luteal phase stays around 12–16 days.',
    };
  }
  return {
    label: 'Extended cycle (36–40 days)',
    summary:
      'Cycles lasting 36 to 40 days are longer than the typical 21–35 day clinical window. Ovulation occurs considerably later than Day 14, making cycle-specific tracking essential.',
  };
}

export function buildCyclePseoConfig(days: number): RouteSeoConfig {
  const defaultLuteal = 14;
  const ovulationDay = days - defaultLuteal + 1; // 1-indexed cycle day
  const fertileStart = Math.max(1, ovulationDay - 5);
  const fertileEnd = Math.min(days, ovulationDay + 1);
  const classification = getCycleClassification(days);

  const faqs: FaqItem[] = [
    {
      question: `When do I ovulate with a ${days}-day cycle?`,
      answer: `In a ${days}-day cycle, ovulation typically occurs around Cycle Day ${ovulationDay} (counting Day 1 as the first day of your period), assuming a standard 14-day luteal phase. Because luteal phases can vary from 10 to 16 days, ovulation may range between Day ${days - 16 + 1} and Day ${days - 10 + 1}.`,
    },
    {
      question: `What is my fertile window in a ${days}-day cycle?`,
      answer: `Your fertile window in a ${days}-day cycle generally spans Day ${fertileStart} through Day ${fertileEnd}. Sperm can survive in fertile cervical mucus for up to 5 days, while an egg remains viable for 12–24 hours after release.`,
    },
    {
      question: `Is a ${days}-day menstrual cycle normal?`,
      answer: `${classification.summary} If your cycle length suddenly changes by more than 7–9 days consistently, consider speaking with an OB-GYN or healthcare clinician.`,
    },
    {
      question: `How many periods a year do you get with a ${days}-day cycle?`,
      answer: `With a consistent ${days}-day cycle, you will experience approximately ${(365 / days).toFixed(1)} menstrual cycles per year (roughly ${Math.floor(365 / days)} to ${Math.ceil(365 / days)} periods annually).`,
    },
  ];

  return {
    path: `/cycle/${days}-day-cycle`,
    mode: 'cycle-pseo',
    presetCycleLength: days,
    title: `${days}-Day Cycle Ovulation & Period Calculator | CycleClarity`,
    description: `Calculate ovulation day (Day ${ovulationDay}), fertile window (Days ${fertileStart}–${fertileEnd}), and next period dates for a ${days}-day menstrual cycle.`,
    h1: `${days}-Day Cycle Ovulation & Period Calculator`,
    subtitle: `Tailored fertility and period forecast for a ${days}-day cycle. Ovulation typically occurs around Day ${ovulationDay}, with peak fertility from Day ${fertileStart} to Day ${fertileEnd}.`,
    faqs,
  };
}

export const CORE_ROUTE_CONFIGS: Record<string, RouteSeoConfig> = {
  '/': {
    path: '/',
    mode: 'standard',
    title: 'Period & Ovulation Calculator – Private Cycle & Fertility Tracker',
    description:
      'Calculate your next period, ovulation day, and fertile window privately in your browser. Includes 6-month calendar, symptom log, and .ics calendar export.',
    h1: 'Menstrual Cycle Calculator',
    subtitle:
      'Estimate your next period, fertile window, and peak ovulation day instantly with a 6-month visual forecast.',
    faqs: [
      {
        question: 'How does this period and ovulation calculator work?',
        answer:
          'It uses your Last Period Start Date (LMP), average cycle length, and luteal phase length to project your next period (LMP + Cycle Length), your estimated ovulation day (Next Period − Luteal Phase), and your 7-day fertile window.',
      },
      {
        question: 'Is my menstrual cycle data really private?',
        answer:
          'Yes. CycleClarity runs 100% locally in your web browser. Your dates, symptom logs, and notes are saved strictly in browser localStorage and are never transmitted to any server.',
      },
      {
        question: 'How accurate is an ovulation calculator?',
        answer:
          'Calendar-based calculators provide reliable biological estimates for regular cycles, especially when personalized with your cycle and luteal phase lengths. However, stress, illness, sleep, and hormonal shifts can shift ovulation earlier or later.',
      },
      {
        question: 'Can I add my predicted period and ovulation dates to Google or Apple Calendar?',
        answer:
          'Yes. Click "Add to Calendar (.ics)" to generate a standard calendar file directly in your browser that imports cleanly into Google Calendar, Apple Calendar, and Outlook.',
      },
    ],
  },
  '/irregular-period-calculator': {
    path: '/irregular-period-calculator',
    mode: 'irregular',
    title: 'Irregular Period Calculator – Average Cycle & Wide Fertile Window',
    description:
      'Enter your last 3 period start dates to calculate your shortest, longest, and average cycle length plus your wider fertile window privately.',
    h1: 'Irregular Period Calculator',
    subtitle:
      'Enter your last three period start dates to compute your cycle variation, shortest-to-longest period range, and wider fertile window.',
    faqs: [
      {
        question: 'How do you calculate ovulation when periods are irregular?',
        answer:
          'When cycle lengths vary from month to month, a single ovulation date is less reliable. Instead, we calculate the earliest and latest expected ovulation dates based on your shortest and longest recent cycles to form a wider fertile window.',
      },
      {
        question: 'What counts as an irregular menstrual cycle?',
        answer:
          'In adults, cycles shorter than 21 days, longer than 35 days, or varying by more than 7 to 9 days from cycle to cycle are commonly considered irregular.',
      },
      {
        question: 'Why does the calculator ask for 3 past period dates?',
        answer:
          'Three start dates provide two complete cycle intervals, allowing the calculator to identify your shortest cycle, longest cycle, and average length instead of relying on a single month.',
      },
      {
        question: 'What else helps track ovulation with irregular cycles?',
        answer:
          'Pairing calendar ranges with basal body temperature (BBT) tracking, cervical mucus observations, or LH ovulation predictor kits (OPKs) provides real-time confirmation of ovulation.',
      },
    ],
  },
  '/safe-days-calculator': {
    path: '/safe-days-calculator',
    mode: 'safe-days',
    title: 'Safe Days Calculator – Lower-Fertility Calendar & Cycle Estimator',
    description:
      'View estimated lower-fertility ("safe") days alongside your fertile window and ovulation day. 100% private browser-based cycle calendar.',
    h1: 'Safe Days Calculator',
    subtitle:
      'Identify lower-fertility days outside your estimated fertile window, with clear educational guidance on biological variability.',
    faqs: [
      {
        question: 'What are "safe days" in a menstrual cycle?',
        answer:
          'Lower-fertility or "safe" days refer to the phases of your cycle outside your 7-day fertile window—typically the days shortly before your next period after ovulation has already occurred and the egg is no longer viable.',
      },
      {
        question: 'Can I rely on a safe days calculator as birth control?',
        answer:
          'No. Calendar calculations alone are not a reliable form of contraception. Ovulation can shift unpredictably due to stress, travel, illness, or natural cycle variation, and sperm can survive up to 5 days.',
      },
      {
        question: 'Are the days right after my period always safe?',
        answer:
          'Not necessarily, especially for cycles shorter than 26 days. If you ovulate around Day 10–12 and sperm survive up to 5 days, intercourse during or right after menstruation can still lead to pregnancy.',
      },
      {
        question: 'Which phase is generally lowest in fertility?',
        answer:
          'The late luteal phase—beginning 2 to 3 days after confirmed ovulation until your next period starts—has the lowest conception probability because the released egg survives only 12–24 hours.',
      },
    ],
  },
  '/due-date-calculator': {
    path: '/due-date-calculator',
    mode: 'due-date',
    title: 'Pregnancy Due Date Calculator – Cycle-Adjusted Naegele’s Rule',
    description:
      'Estimate your pregnancy due date, current gestational week, and trimester using cycle-adjusted Naegele’s Rule or conception date privately.',
    h1: 'Pregnancy Due Date Calculator',
    subtitle:
      'Calculate your estimated due date (EDD), current week of pregnancy, and trimester milestones using cycle-adjusted Naegele’s Rule.',
    faqs: [
      {
        question: 'How does cycle length affect my pregnancy due date?',
        answer:
          'Standard Naegele’s Rule assumes a 28-day cycle with ovulation on Day 14 (LMP + 280 days). If your cycles are longer or shorter, we adjust the due date by adding (Cycle Length − 28) days for a closer estimate.',
      },
      {
        question: 'How accurate is an estimated due date?',
        answer:
          'Only about 4–5% of babies are born on their exact due date. Most spontaneous deliveries occur between 37 and 42 weeks. Your prenatal provider may refine your due date using a first-trimester dating ultrasound.',
      },
      {
        question: 'How are pregnancy weeks and trimesters counted?',
        answer:
          'Gestational age is counted from the first day of your last menstrual period (about 2 weeks before conception). First trimester runs Weeks 1–13, Second Trimester Weeks 14–27, and Third Trimester Week 28 through birth.',
      },
      {
        question: 'Can I calculate my due date from conception date instead?',
        answer:
          'Yes. Switch the calculation mode to "Conception Date" to add 266 days (38 weeks) directly from your known ovulation or conception date.',
      },
    ],
  },
  '/fertility-window-calculator': {
    path: '/fertility-window-calculator',
    mode: 'fertility-window',
    title: 'Fertile Window & Conception Calculator – Peak Fertility Days',
    description:
      'Pinpoint your 7-day fertile window and highest-probability conception days privately in your browser with a multi-month ovulation calendar.',
    h1: 'Fertile Window & Conception Calculator',
    subtitle:
      'See the 7-day conception window each month, highlighting the highest-probability days leading up to and including ovulation.',
    faqs: [
      {
        question: 'Which days in the fertile window have the highest chance of conception?',
        answer:
          'The two days immediately before ovulation (O-2 and O-1) and ovulation day itself typically offer the highest probability of conception, because viable sperm are already waiting in the fallopian tubes when the egg is released.',
      },
      {
        question: 'Why is the fertile window 7 days long if an egg only lives 24 hours?',
        answer:
          'While an unfertilized egg survives only 12–24 hours after ovulation, sperm can remain viable inside fertile cervical mucus for up to 5 days. Including 5 days before ovulation plus ovulation day and 1 buffer day creates a 7-day window.',
      },
      {
        question: 'What is the luteal phase setting in Advanced Settings?',
        answer:
          'The luteal phase is the number of days between ovulation and the start of your next period. While 14 days is the textbook average, healthy luteal phases range from 10 to 16 days and tend to stay consistent for each person.',
      },
      {
        question: 'How far ahead does the fertility calendar forecast?',
        answer:
          'You can toggle between a 3-month and 6-month forecast calendar and export upcoming ovulation and fertile window dates directly to your personal calendar via .ics.',
      },
    ],
  },
  '/about': {
    path: '/about',
    mode: 'about',
    title: 'About CycleClarity – Private Browser-Based Cycle Calculator',
    description:
      'Learn about CycleClarity’s mission to provide a fast, 100% private, browser-based period, ovulation, and due date calculator with zero login or server tracking.',
    h1: 'About CycleClarity',
    subtitle:
      'Fast, transparent, and 100% browser-based menstrual cycle and fertility estimation with zero accounts and zero server storage.',
    faqs: [],
  },
  '/privacy-policy': {
    path: '/privacy-policy',
    mode: 'privacy',
    title: 'Privacy Policy – CycleClarity Local-Only Cycle Tracker',
    description:
      'Read CycleClarity’s Privacy Policy. All cycle dates, settings, and symptom logs remain strictly in your browser localStorage, with standard AdSense cookie disclosures.',
    h1: 'Privacy Policy',
    subtitle:
      'Your menstrual dates, cycle settings, and symptom notes stay strictly inside your browser and are never transmitted to any server.',
    faqs: [],
  },
  '/terms': {
    path: '/terms',
    mode: 'terms',
    title: 'Terms of Use & Medical Disclaimer – CycleClarity',
    description:
      'Review CycleClarity’s Terms of Use, acceptable educational use guidelines, limitation of liability, and medical disclaimer.',
    h1: 'Terms of Use',
    subtitle:
      'Educational usage terms, limitation of liability, and important biological estimation disclaimers.',
    faqs: [],
  },
  '/contact': {
    path: '/contact',
    mode: 'contact',
    title: 'Contact CycleClarity – Support & Feedback',
    description:
      'Contact CycleClarity for technical support, feedback, or compliance inquiries. No personal health data should be sent via email.',
    h1: 'Contact Us',
    subtitle:
      'Reach our team for site feedback, bug reports, or privacy and compliance questions.',
    faqs: [],
  },
};

export function resolveRouteConfig(pathname: string): RouteSeoConfig {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname || '/';

  if (CORE_ROUTE_CONFIGS[normalized]) {
    return CORE_ROUTE_CONFIGS[normalized];
  }

  const cycleMatch = normalized.match(/^\/cycle\/(\d{2})-day-cycle$/);
  if (cycleMatch) {
    const days = Number(cycleMatch[1]);
    if (days >= 21 && days <= 40) {
      return buildCyclePseoConfig(days);
    }
  }

  // Fallback to main hub
  return CORE_ROUTE_CONFIGS['/'];
}
