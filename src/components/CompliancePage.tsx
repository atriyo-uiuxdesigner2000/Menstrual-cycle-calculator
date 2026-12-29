import React from 'react';
import { ArrowLeft, Mail, ShieldCheck, FileText, Lock, Info } from 'lucide-react';

interface CompliancePageProps {
  mode: 'about' | 'privacy' | 'terms' | 'contact';
  onNavigate: (path: string) => void;
}

export const CompliancePage: React.FC<CompliancePageProps> = ({
  mode,
  onNavigate,
}) => {
  return (
    <article className="bg-white border border-rose-100 rounded-2xl p-6 sm:p-8 shadow-xs max-w-4xl space-y-6">
      <div>
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 hover:text-rose-800 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Period &amp; Ovulation Calculator</span>
        </a>
      </div>

      {mode === 'about' && (
        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="flex items-center gap-2 text-rose-700 text-xs font-semibold">
            <Info className="w-4 h-4" />
            <span>Our Mission</span>
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Built for Simplicity, Speed, and Total Privacy
            </h2>
            <p>
              CycleClarity was created with a straightforward goal: to give
              people a calm, accurate, and fast menstrual cycle and ovulation
              estimator without forcing account sign-ups, cloud syncing, or
              intrusive data collection.
            </p>
            <p>
              Most cycle-tracking apps require creating a profile and uploading
              sensitive reproductive health dates to remote servers. CycleClarity
              takes the opposite approach—every calculation runs directly inside
              your browser in real time, with zero server transmission and zero
              login walls.
            </p>
          </section>

          <section className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              What You Can Do with CycleClarity
            </h2>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                <strong>Period &amp; Ovulation Calculator:</strong> Project your
                next period, peak ovulation day, and 7-day fertile window across
                a 3- to 6-month interactive calendar.
              </li>
              <li>
                <strong>Irregular Period Mode:</strong> Enter your last three
                period start dates to calculate cycle variation, shortest/longest
                range, and a wider fertile window.
              </li>
              <li>
                <strong>Safe Days &amp; Fertility Modes:</strong> Explore
                lower-fertility estimates alongside clear biological variability
                guidance, or focus on peak conception days.
              </li>
              <li>
                <strong>Due Date Calculator:</strong> Estimate gestational age,
                trimester milestones, and due dates using cycle-adjusted
                Naegele&apos;s Rule.
              </li>
              <li>
                <strong>Zero-API Export &amp; Backups:</strong> Download `.ics`
                calendar reminders for Google or Apple Calendar and export/import
                JSON backups locally anytime.
              </li>
            </ul>
          </section>
        </div>
      )}

      {mode === 'privacy' && (
        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="flex items-center gap-2 text-emerald-800 text-xs font-semibold">
            <Lock className="w-4 h-4" />
            <span>Last Updated: December 2026</span>
          </div>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              1. Local-Only Health Data Storage
            </h2>
            <p>
              CycleClarity operates 100% client-side in your browser. All period
              dates, cycle length preferences, luteal phase settings, and daily
              symptom or mood logs you enter are stored strictly in your
              browser&apos;s <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>.
            </p>
            <p>
              We do not operate user accounts, we do not maintain a database of
              health records, and your cycle inputs or symptom notes are never
              sent to or stored on CycleClarity servers. You may export a JSON
              copy or permanently erase all stored data at any time using the
              on-page data controls.
            </p>
          </section>

          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              2. Third-Party Advertising &amp; Cookies (Google AdSense)
            </h2>
            <p>
              To keep CycleClarity free to use, this site may display
              advertisements served by third-party advertising partners,
              including <strong>Google AdSense</strong>.
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>
                Third-party vendors, including Google, use cookies or similar
                identifiers to serve ads based on a user&apos;s prior visits to
                this website or other websites on the internet.
              </li>
              <li>
                Google&apos;s use of advertising cookies enables it and its
                partners to serve ads to users based on their visit to this site
                and/or other sites on the internet.
              </li>
              <li>
                Advertising partners never receive access to the cycle dates,
                pregnancy dates, or symptom logs saved in your browser&apos;s{' '}
                <code className="text-xs bg-slate-100 px-1.5 py-0.5 rounded">localStorage</code>.
              </li>
              <li>
                Users may opt out of personalized advertising by visiting{' '}
                <a
                  href="https://www.google.com/settings/ads"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-700 underline hover:text-rose-800"
                >
                  Google Ads Settings
                </a>{' '}
                or by visiting{' '}
                <a
                  href="https://www.aboutads.info/choices/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-rose-700 underline hover:text-rose-800"
                >
                  www.aboutads.info/choices
                </a>
                .
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              3. Hosting Logs &amp; External Links
            </h2>
            <p>
              Our static site hosting provider may process standard technical
              connection metadata (such as IP address and requested URL path)
              strictly to deliver web pages reliably and securely. CycleClarity
              is not responsible for the privacy practices of external websites
              linked from this site.
            </p>
          </section>
        </div>
      )}

      {mode === 'terms' && (
        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="flex items-center gap-2 text-rose-700 text-xs font-semibold">
            <FileText className="w-4 h-4" />
            <span>Last Updated: December 2026</span>
          </div>

          <section className="space-y-2.5">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              1. Acceptance &amp; Acceptable Educational Use
            </h2>
            <p>
              By accessing or using CycleClarity, you agree to use the site
              solely for lawful personal, informational, and educational
              purposes. You agree not to disrupt, scrape abusively, or misuse
              the site or its static infrastructure.
            </p>
          </section>

          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              2. Medical Disclaimer (Not Medical Advice or Contraception)
            </h2>
            <p>
              All period predictions, ovulation estimates, fertile windows, safe
              days, irregular-cycle ranges, and pregnancy due dates generated by
              CycleClarity are <strong>statistical biological estimates</strong>{' '}
              based on standard calendar formulas and user-entered inputs.
            </p>
            <p>
              CycleClarity does <strong>not</strong> provide medical advice,
              clinical diagnosis, or treatment, and must{' '}
              <strong>never be used as a form of contraception</strong> or
              pregnancy prevention. Menstrual cycles vary naturally due to
              stress, illness, travel, hormonal conditions, and age. Always
              consult a qualified physician or OB-GYN for medical decisions.
            </p>
          </section>

          <section className="space-y-2.5 pt-2 border-t border-slate-100">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              3. Limitation of Liability
            </h2>
            <p>
              CycleClarity is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind, express or
              implied. To the maximum extent permitted by law, CycleClarity and
              its creators shall not be liable for any direct, indirect,
              incidental, or consequential damages arising from reliance on
              cycle calculations, browser data loss, or use of this website.
            </p>
          </section>
        </div>
      )}

      {mode === 'contact' && (
        <div className="space-y-5 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="flex items-center gap-2 text-rose-700 text-xs font-semibold">
            <Mail className="w-4 h-4" />
            <span>Support &amp; Inquiries</span>
          </div>

          <section className="space-y-3">
            <h2 className="font-display text-xl font-semibold text-slate-900">
              Get in Touch
            </h2>
            <p>
              Have a question about how our cycle calculators work, spotted a
              browser compatibility issue, or need to reach us regarding privacy
              or advertising compliance? Email us directly:
            </p>

            <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-slate-500">
                  Support Email
                </div>
                <a
                  href="mailto:support@cycleclarity.app"
                  className="text-base sm:text-lg font-bold text-rose-700 hover:text-rose-800 underline underline-offset-4"
                >
                  support@cycleclarity.app
                </a>
              </div>
              <a
                href="mailto:support@cycleclarity.app?subject=CycleClarity%20Inquiry"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <Mail className="w-4 h-4" />
                <span>Send Email</span>
              </a>
            </div>
          </section>

          <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700 space-y-1">
              <div className="font-bold text-slate-900">
                Please Do Not Email Personal Medical Data
              </div>
              <p>
                CycleClarity is designed to keep your reproductive health data
                strictly inside your own browser. When emailing support, please
                do not include personal health histories, cycle logs, or
                identifying medical details—and note that we cannot provide
                individual medical advice.
              </p>
            </div>
          </section>
        </div>
      )}
    </article>
  );
};
