import { FormEvent, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { JOB_TRACKS, STUDIO_IMAGES, STUDIO_INFO } from '../data/studioData';
import {
  JobApplicationValues,
  SubmissionSummary,
  createSubmissionSummary,
  validateJobApplicationForm,
} from '../utils/studioLogic';
import { submitStudioForm } from '../utils/apiClient';
import { HoverPreviewIndex } from '../components/HoverPreviewIndex';
import { MarqueeBanner } from '../components/MarqueeBanner';
import { Reveal } from '../components/Reveal';
import { ScrambleText } from '../components/ScrambleText';
import { SpotlightCard } from '../components/SpotlightCard';

interface JobsPageProps {
  onSubmitted: (summary: SubmissionSummary) => void;
}

export function JobsPage({ onSubmitted }: JobsPageProps) {
  const [values, setValues] = useState<JobApplicationValues>({
    name: '',
    email: '',
    phone: '',
    role: JOB_TRACKS[0].title,
    portfolio: '',
    note: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRoles, setSubmittedRoles] = useState<string[]>([]);

  const selectRole = (title: string) => {
    setValues((prev) => ({ ...prev, role: title }));
    document.getElementById('job-application-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = validateJobApplicationForm(values);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    const fields = [
      { label: 'Name', value: values.name },
      { label: 'Email', value: values.email },
      { label: 'Phone', value: values.phone },
      { label: 'Role Track', value: values.role },
      { label: 'Portfolio Link', value: values.portfolio },
      { label: 'Note', value: values.note },
    ];
    const subject = `Job Application: ${values.role} (${values.name})`;
    const serverRecord = await submitStudioForm({
      formType: 'Career Application',
      subject,
      fields,
    });
    const summary = createSubmissionSummary(
      'Career Application',
      subject,
      fields,
      serverRecord?.id
    );
    setSubmittedRoles((prev) => [values.role, ...prev]);
    onSubmitted(summary);
    setValues({
      name: '',
      email: '',
      phone: '',
      role: JOB_TRACKS[0].title,
      portfolio: '',
      note: '',
    });
  };

  return (
    <div className="pt-24 pb-16 sm:pt-28 sm:pb-24 lg:pt-36 lg:pb-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <Reveal className="max-w-3xl">
          <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-4">
            <ScrambleText text="CAREERS AT GRAFINO STUDIO" trigger="inView" />
          </p>
          <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0A0A0A] dark:text-white leading-[0.98] text-balance">
            Build meaningful creative work with{' '}
            <span className="font-editorial font-normal text-[#EE7104]">discipline.</span>
          </h1>
          <p className="mt-5 text-base sm:text-lg leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
            Based in {STUDIO_INFO.location} and collaborating digitally, we welcome designers, full-stack engineers, SEO strategists, and video editors who care deeply about craft.
          </p>
        </Reveal>

        {/* Studio Culture Pillars */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              idx: '01',
              title: 'Craft Before Hype',
              desc: 'We ship crisp design systems, maintainable code, and measurable marketing results rather than shortcuts.',
            },
            {
              idx: '02',
              title: 'Cross-Disciplinary Growth',
              desc: 'Work alongside graphic designers, programmers, marketers, and AI innovators on real client launches.',
            },
            {
              idx: '03',
              title: 'Ownership & Reliability',
              desc: 'Direct mentorship, clear milestones, and respect for focused deep work across every project track.',
            },
          ].map((pillar, i) => (
            <Reveal key={pillar.idx} delay={i * 0.07} className="h-full">
              <SpotlightCard className="h-full">
                <div className="h-full rounded-[15px] border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111] p-6 transition-colors hover:border-[#EE7104]/50">
                  <span className="font-mono-tech text-[10px] text-[#D46200] dark:text-[#EE7104]">
                    {pillar.idx} · STUDIO CULTURE
                  </span>
                  <h2 className="mt-3 font-display text-xl font-bold text-[#0A0A0A] dark:text-white">
                    {pillar.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#52525B] dark:text-[#9CA3AF]">
                    {pillar.desc}
                  </p>
                </div>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>

        {/* Open Creative & Engineering Tracks (Hairline Editorial Index with Floating Hover Preview) */}
        <section className="mt-16">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-mono-tech text-[11px] text-[#D46200] dark:text-[#EE7104] mb-3">
                <ScrambleText text="OPEN TRACKS" trigger="inView" />
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0A0A0A] dark:text-white">
                Current Opportunities
              </h2>
            </div>
            <p className="font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF]">
              HOVER TO PREVIEW · SELECT TRACK TO APPLY
            </p>
          </div>

          <HoverPreviewIndex
            testId="jobs-hover-index"
            items={JOB_TRACKS.map((track) => {
              const previewMap: Record<
                string,
                { image: string; accent: 'orange' | 'magenta' | 'cyan' }
              > = {
                'job-graphic': { image: STUDIO_IMAGES.brandDesign, accent: 'orange' },
                'job-fullstack': { image: STUDIO_IMAGES.webEngineering, accent: 'cyan' },
                'job-seo': { image: STUDIO_IMAGES.digitalGrowth, accent: 'magenta' },
                'job-video': { image: STUDIO_IMAGES.videoProduction, accent: 'orange' },
              };
              const spec = previewMap[track.id] ?? {
                image: STUDIO_IMAGES.showcaseEditorial,
                accent: 'orange' as const,
              };
              return {
                id: track.id,
                index: track.index,
                category: track.department.toUpperCase(),
                title: track.title,
                meta: `${track.location.toUpperCase()} · ${track.type.toUpperCase()}`,
                summary: `${track.summary} Skills: ${track.skills.join(', ')}.`,
                previewImage: spec.image,
                previewAlt: `${track.title} studio environment preview`,
                accent: spec.accent,
                actionLabel: 'APPLY FOR TRACK',
                selected: values.role === track.title,
                onAction: () => selectRole(track.title),
              };
            })}
          />
        </section>

        {/* Application Form */}
        <section
          id="job-application-form"
          className="mt-16 overflow-hidden rounded-2xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FFFFFF] dark:bg-[#111111]"
        >
          <MarqueeBanner phrase="JOIN GRAFINO STUDIO" />

          <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-8 lg:p-10 space-y-5">
            {submittedRoles.length > 0 && (
              <div className="rounded-xl border border-[#EE7104]/40 bg-[#EE7104]/10 px-4 py-3 text-xs text-[#0A0A0A] dark:text-white">
                Application recorded for <span className="font-semibold">{submittedRoles[0]}</span>.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <label
                  htmlFor="job-name"
                  className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                >
                  NAME *
                </label>
                <input
                  id="job-name"
                  type="text"
                  required
                  value={values.name}
                  onChange={(e) => setValues({ ...values, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-2.5 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none"
                />
                {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
              </div>

              <div>
                <label
                  htmlFor="job-email"
                  className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                >
                  EMAIL *
                </label>
                <input
                  id="job-email"
                  type="email"
                  required
                  value={values.email}
                  onChange={(e) => setValues({ ...values, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-2.5 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none"
                />
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
              </div>

              <div>
                <label
                  htmlFor="job-phone"
                  className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                >
                  PHONE *
                </label>
                <input
                  id="job-phone"
                  type="tel"
                  required
                  value={values.phone}
                  onChange={(e) => setValues({ ...values, phone: e.target.value })}
                  placeholder="+92-3XX-XXXXXXX"
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-2.5 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none"
                />
                {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="job-role"
                  className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                >
                  ROLE TRACK *
                </label>
                <select
                  id="job-role"
                  value={values.role}
                  onChange={(e) => setValues({ ...values, role: e.target.value })}
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-2.5 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none"
                >
                  {JOB_TRACKS.map((t) => (
                    <option key={t.id} value={t.title}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="job-portfolio"
                  className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
                >
                  PORTFOLIO / GITHUB / BEHANCE LINK *
                </label>
                <input
                  id="job-portfolio"
                  type="url"
                  required
                  value={values.portfolio}
                  onChange={(e) => setValues({ ...values, portfolio: e.target.value })}
                  placeholder="https://..."
                  className="w-full min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-2.5 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none"
                />
                {errors.portfolio && (
                  <p className="mt-1 text-xs text-red-500">{errors.portfolio}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="job-note"
                className="block font-mono-tech text-[10px] text-[#52525B] dark:text-[#9CA3AF] mb-2"
              >
                NOTE *
              </label>
              <textarea
                id="job-note"
                rows={4}
                required
                value={values.note}
                onChange={(e) => setValues({ ...values, note: e.target.value })}
                placeholder="Share your background, key shipped work, and availability..."
                className="w-full rounded-xl border border-[#E5E7EB] dark:border-[#262626] bg-[#FAFAFA] dark:bg-[#161616] px-4 py-3 text-base sm:text-sm text-[#0A0A0A] dark:text-white focus:border-[#EE7104] focus:outline-none resize-y"
              />
              {errors.note && <p className="mt-1 text-xs text-red-500">{errors.note}</p>}
            </div>

            <button
              type="submit"
              className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2 rounded-full bg-[#EE7104] px-8 py-3 font-mono-tech text-xs font-semibold text-white hover:bg-[#d86502] hover:scale-[1.03] hover:shadow-[0_0_26px_rgba(238,113,4,0.45)] transition-all duration-200 cursor-pointer"
            >
              <span>SUBMIT APPLICATION</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
