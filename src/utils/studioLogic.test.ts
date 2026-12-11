import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AGILE_STEPS,
  CLIENT_PARTNERS,
  CLIENT_REVIEWS,
  CORE_SERVICES,
  GLOBAL_TRUST_BADGES,
  HELP_DESK_FAQS,
  HOME_CAPABILITIES,
  HOME_FAQS,
  INDUSTRIES_LIST,
  JOB_TRACKS,
  LEADERSHIP_TEAM,
  NAV_ITEMS,
  PACKAGE_TIERS,
  PHILOSOPHY_STATEMENT,
  SHOWCASE_WORKS,
  STAIRCASE_SERVICES,
  STUDIO_INFO,
  TECH_STACK_ITEMS,
  UPCOMING_EVENTS,
  VERIFIED_METRICS,
} from '../data/studioData';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  createSubmissionSummary,
  filterFaqs,
  filterServices,
  formatStudioClock,
  getUpcomingAppointmentDates,
  normalizeRoutePath,
  validateAppointmentForm,
  validateContactForm,
  validateCustomPackageForm,
  validateEventRegistrationForm,
  validateHelpDeskForm,
  validateJobApplicationForm,
  validateSubscriptionForm,
} from './studioLogic';

test('verified business facts and zero prohibited copy strings', () => {
  assert.equal(STUDIO_INFO.brandName, 'Grafino Studio');
  assert.equal(STUDIO_INFO.location, 'Mustafa Town, Haroonabad, Pakistan');
  assert.equal(STUDIO_INFO.phoneDisplay, '+92-332-7551182');
  assert.equal(STUDIO_INFO.email, 'info@grafino.dpnds.org');
  assert.equal(STUDIO_INFO.aiPlatformUrl, 'https://grafinoai.qzz.io/');
  assert.equal(NAV_ITEMS.length, 11);
  assert.equal(CORE_SERVICES.length, 9);
  assert.equal(VERIFIED_METRICS.length, 6);
  assert.equal(LEADERSHIP_TEAM.length, 3);
  assert.deepEqual(
    LEADERSHIP_TEAM.map((l) => l.name),
    ['Abdul Basit', 'Naina', 'Saba Saleem']
  );
  assert.deepEqual(
    VERIFIED_METRICS.map((m) => m.displayValue),
    ['45%', '85%', '60%', '2,000', '1,200', '500']
  );

  // Ensure zero em-dashes, zero sparkles, zero Odoo remnants, zero Mustfa typo in all data
  const serialized = JSON.stringify({
    STUDIO_INFO,
    NAV_ITEMS,
    VERIFIED_METRICS,
    CORE_SERVICES,
    HOME_CAPABILITIES,
    SHOWCASE_WORKS,
    LEADERSHIP_TEAM,
    PACKAGE_TIERS,
    HOME_FAQS,
    HELP_DESK_FAQS,
    UPCOMING_EVENTS,
    JOB_TRACKS,
    PHILOSOPHY_STATEMENT,
  });
  assert.equal(serialized.includes('\u2014'), false, 'Data must not contain em-dash characters');
  assert.equal(serialized.includes('\u2728'), false, 'Data must not contain sparkle emoji');
  assert.equal(/odoo|mustfa town/i.test(serialized), false, 'Data must not contain Odoo or Mustfa typo');

  // Ensure pricing tiers never invent numeric dollar prices
  for (const tier of PACKAGE_TIERS) {
    assert.equal(tier.priceLabel, 'Custom Quote');
  }
});

test('WhatsApp and mailto builders encode payloads cleanly', () => {
  const wa = buildWhatsAppUrl('Hello Grafino Studio & Team');
  assert.equal(wa.startsWith('https://wa.me/923327551182?text='), true);
  assert.equal(wa.includes('Hello%20Grafino%20Studio%20%26%20Team'), true);

  const mail = buildMailtoUrl('Starter Quote', 'Line 1\nLine 2');
  assert.equal(mail.startsWith('mailto:info@grafino.dpnds.org?subject='), true);
  assert.equal(mail.includes('Starter%20Quote'), true);

  const summary = createSubmissionSummary('Contact Inquiry', 'Web Redesign', [
    { label: 'Name', value: 'Ayesha Khan' },
    { label: 'Company', value: '' },
  ]);
  assert.equal(summary.fields.length, 1);
  assert.equal(summary.whatsappUrl.includes('Ayesha%20Khan'), true);
});

test('contact form validation rejects missing/invalid fields and accepts valid data', () => {
  const bad = validateContactForm({
    name: '',
    phone: '12',
    email: 'invalid',
    company: '',
    subject: '',
    question: 'short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.subject);
  assert.ok(bad.errors.question);

  const good = validateContactForm({
    name: 'Bilal Ahmed',
    phone: '+92-300-1234567',
    email: 'bilal@example.com',
    company: 'Crescent Mills',
    subject: 'Brand Redesign',
    question: 'We need a complete graphic design and responsive web overhaul.',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('subscription and custom package validators enforce required fields', () => {
  const badSub = validateSubscriptionForm({
    name: '',
    phone: '',
    email: 'nope',
    subscription: '',
    title: '',
    specialNote: '',
  });
  assert.equal(badSub.valid, false);
  assert.equal(Object.keys(badSub.errors).length, 6);

  const goodSub = validateSubscriptionForm({
    name: 'Usman Tariq',
    phone: '+92 332 7551182',
    email: 'usman@brand.pk',
    subscription: 'Growth Package',
    title: 'E-Commerce Growth Sprint',
    specialNote: 'Need web redesign plus SEO rollout.',
  });
  assert.equal(goodSub.valid, true);

  const goodCustom = validateCustomPackageForm({
    name: 'Zainab Ali',
    phone: '+923321112233',
    email: 'zainab@studio.pk',
    title: 'Launch Bundle',
    productsName: 'Web Design, Video Production, Custom Song Creation',
    specialNote: 'Target launch in 6 weeks.',
  });
  assert.equal(goodCustom.valid, true);
});

test('help desk, appointments, jobs, and events validators work accurately', () => {
  assert.equal(
    validateHelpDeskForm({
      name: 'Hamza',
      email: 'hamza@company.com',
      phone: '+92-301-9988776',
      category: 'Website Support',
      priority: 'High',
      description: 'Need assistance updating DNS and SSL settings.',
    }).valid,
    true
  );

  assert.equal(
    validateAppointmentForm({
      service: 'Web Design',
      date: '2026-12-01',
      timeSlot: '02:00 PM PKT',
      name: 'Hira Malik',
      phone: '+92-321-4455667',
      email: 'hira@example.com',
      notes: 'Bringing current site brief',
    }).valid,
    true
  );

  assert.equal(
    validateJobApplicationForm({
      name: 'Omar Farooq',
      email: 'omar@dev.io',
      phone: '+92-345-2233445',
      role: 'Full-Stack Web Developer',
      portfolio: 'https://github.com/omar',
      note: '4 years of React and TypeScript production experience.',
    }).valid,
    true
  );

  assert.equal(
    validateEventRegistrationForm({
      name: 'Sana Iqbal',
      email: 'sana@design.co',
      phone: '+92-333-1122334',
      sessionTitle: UPCOMING_EVENTS[0].title,
    }).valid,
    true
  );
});

test('service filtering, FAQ filtering, routing, and date/clock utilities', () => {
  const eng = filterServices(CORE_SERVICES, 'Engineering', '');
  assert.equal(eng.length, 2);

  const song = filterServices(CORE_SERVICES, 'All', 'jingles');
  assert.equal(song.length, 1);
  assert.equal(song[0].id, 'custom-song-creation');

  const demoFaqs = filterFaqs(HELP_DESK_FAQS, 'free demo');
  assert.equal(demoFaqs.length >= 1, true);

  assert.equal(normalizeRoutePath('/subscription-package/'), '/subscription-package');
  assert.equal(normalizeRoutePath('/unknown-route'), '/');

  const dates = getUpcomingAppointmentDates(new Date('2026-11-20T10:00:00Z'), 6);
  assert.equal(dates.length, 6);
  for (const d of dates) {
    assert.notEqual(d.dayName, 'Sun');
  }

  const clock = formatStudioClock(new Date('2026-11-20T10:00:00Z'));
  assert.equal(clock.startsWith('EST. 2026 | '), true);
});

test('new HomePage modular datasets satisfy structural and copy requirements', () => {
  // 1. Clients Marquee 8 verified client companies & logos (4 on row 1, 4 on row 2)
  assert.equal(CLIENT_PARTNERS.length, 8);
  assert.equal(CLIENT_PARTNERS.filter((p) => p.row === 1).length, 4);
  assert.equal(CLIENT_PARTNERS.filter((p) => p.row === 2).length, 4);
  const partnerNames = CLIENT_PARTNERS.map((p) => p.name);
  for (const required of [
    'odii Network',
    'Vital Group',
    'Lionex Battery',
    'SaveOn Mart',
    'Galaxy Plaza',
    'Evergreen Solar Energy',
    'Dar-e-Arqam HND',
    'GTA',
  ]) {
    assert.equal(partnerNames.includes(required), true, `Missing partner: ${required}`);
  }

  // 2. Services Staircase 4 core pillars
  assert.equal(STAIRCASE_SERVICES.length, 4);

  // 3. Global Trust Globe 8 review platform badges (Google Reviews, Trustpilot, Quora, Reddit)
  assert.equal(GLOBAL_TRUST_BADGES.length, 8);
  const badgePlatforms = new Set(GLOBAL_TRUST_BADGES.map((b) => b.platform));
  assert.deepEqual(
    ['google', 'quora', 'reddit', 'trustpilot'],
    Array.from(badgePlatforms).sort()
  );

  // 4. Tech Stack 3 alternating rows covering all 18 requested technologies
  assert.equal(TECH_STACK_ITEMS.length, 18);
  assert.equal(TECH_STACK_ITEMS.filter((t) => t.row === 1).length, 6);
  assert.equal(TECH_STACK_ITEMS.filter((t) => t.row === 2).length, 6);
  assert.equal(TECH_STACK_ITEMS.filter((t) => t.row === 3).length, 6);
  const techNames = TECH_STACK_ITEMS.map((t) => t.name);
  for (const tech of [
    'React',
    'TypeScript',
    'Next.js',
    'Tailwind CSS',
    'Three.js',
    'Node.js',
    'Python',
    'Odoo',
    'WordPress',
    'PostgreSQL',
    'Flutter',
    'Figma',
    'Adobe Illustrator',
    'Photoshop',
    'Premiere Pro',
    'After Effects',
    'Technical SEO',
    'Grafino AI',
  ]) {
    assert.equal(techNames.includes(tech), true, `Missing tech stack item: ${tech}`);
  }

  // 5. Agile Framework 3 steps with ascending thresholds
  assert.equal(AGILE_STEPS.length, 3);
  assert.deepEqual(
    AGILE_STEPS.map((s) => s.threshold),
    [0.15, 0.5, 0.85]
  );

  // 6. Industries We Serve 12 sectors
  assert.equal(INDUSTRIES_LIST.length, 12);

  // 7. Client Reviews seeded with 5-star ratings
  assert.equal(CLIENT_REVIEWS.length >= 6, true);
  for (const rev of CLIENT_REVIEWS) {
    assert.equal(rev.rating, 5);
  }

  // Copy hygiene across all new data
  const newSerialized = JSON.stringify({
    CLIENT_PARTNERS,
    STAIRCASE_SERVICES,
    GLOBAL_TRUST_BADGES,
    TECH_STACK_ITEMS,
    AGILE_STEPS,
    INDUSTRIES_LIST,
    CLIENT_REVIEWS,
  });
  assert.equal(newSerialized.includes('\u2014'), false, 'New data must not contain em-dash');
  assert.equal(newSerialized.includes('\u2728'), false, 'New data must not contain sparkle emoji');
});
