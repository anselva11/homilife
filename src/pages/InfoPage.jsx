import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, Headset, FileText, Mail } from 'lucide-react';
import { PageTransition } from '../components/common/MotionPrimitives';

const INFO_CONTENT = {
  about: {
    title: 'About HOMILIFE',
    subtitle: 'Find Your Place. Live Your Life.',
    icon: ShieldCheck,
    body: [
      'HOMILIFE is an Indonesian hospitality and accommodation marketplace designed to unify short-term travel stays and long-term residential rentals in a single trusted platform.',
      'From student and professional kost rooms in Bandung and Yogyakarta to business hotels in Jakarta and serene coastal villas in Bali, HOMILIFE connects verified property partners directly with guests.',
      'Every listing submitted by property owners goes through administrator review before becoming publicly visible, ensuring accurate photography, transparent IDR pricing, and reliable host contact details.',
    ],
  },
  contact: {
    title: 'Contact HOMILIFE Hospitality Care',
    subtitle: '24/7 Support for Guests & Property Partners',
    icon: Mail,
    body: [
      'Customer Care & Booking Desk: support@homilife.id | +62 21 5080 9900',
      'Property Partner Onboarding: partners@homilife.id',
      'Headquarters: Jl. Jenderal Sudirman Kav. 52–53, Jakarta Selatan 12190, Indonesia.',
    ],
  },
  help: {
    title: 'Help Center',
    subtitle: 'Answers for Travelers, Residents & Property Partners',
    icon: Headset,
    body: [
      'How do bookings work? Browse verified properties on the Explore page, select your check-in and check-out dates, and submit a booking request. You can track confirmation status in your Customer Dashboard.',
      'How do I list my property? Register or log in, click "List Your Property", complete the property details and upload photographs. Your listing will enter PENDING REVIEW status and go live once approved by an administrator.',
      'Can I book monthly or yearly stays? Yes—many kost, apartments, and houses on HOMILIFE support monthly and yearly rates alongside nightly bookings.',
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    subtitle: 'Platform Guidelines & Booking Policies',
    icon: FileText,
    body: [
      'By using HOMILIFE, guests and property owners agree to provide accurate registration information and adhere to property house rules, check-in/check-out schedules, and local Indonesian regulations.',
      'Property owners are responsible for keeping pricing, availability status, and photographs accurate. HOMILIFE administrators reserve the right to reject or remove listings that violate quality or safety standards.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How HOMILIFE Protects Your Data',
    icon: ShieldCheck,
    body: [
      'HOMILIFE stores authentication credentials securely via Supabase Auth and enforces PostgreSQL Row Level Security (RLS) across all user profiles, bookings, favorites, inquiries, and property records.',
      'Personal booking details are shared only with the relevant property owner for reservation fulfillment and are never sold to third parties.',
    ],
  },
};

export function InfoPage() {
  const { topic } = useParams();
  const content = INFO_CONTENT[topic] || INFO_CONTENT.about;
  const Icon = content.icon;

  return (
    <PageTransition>
      <div className="bg-brand-soft py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-8 shadow-card sm:p-10">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-tint text-brand-primary">
              <Icon className="h-6 w-6" />
            </div>
            <h1 className="mt-4 text-3xl font-extrabold text-navy">{content.title}</h1>
            <p className="mt-1 text-sm font-semibold text-brand-primary">{content.subtitle}</p>
            <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-text sm:text-base">
              {content.body.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
