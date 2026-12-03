import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm leading-relaxed text-slate-300">
              Find Your Place. Live Your Life. Indonesia&apos;s trusted accommodation marketplace
              connecting travelers and residents with verified hotels, kost, houses, apartments,
              villas, and homestays.
            </p>
            <div className="flex items-center gap-3 pt-1">
              {[
                { Icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { Icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                { Icon: Twitter, label: 'Twitter', href: 'https://x.com' },
                { Icon: Youtube, label: 'YouTube', href: 'https://youtube.com' },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-light text-slate-200 transition hover:bg-brand-primary hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Explore Stays */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-light">
              Accommodations
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/explore?category=kost" className="hover:text-white">
                  Kost / Boarding Houses
                </Link>
              </li>
              <li>
                <Link to="/explore?category=hotel" className="hover:text-white">
                  Hotels &amp; Resorts
                </Link>
              </li>
              <li>
                <Link to="/explore?category=house" className="hover:text-white">
                  Family Houses
                </Link>
              </li>
              <li>
                <Link to="/explore?category=apartment" className="hover:text-white">
                  City Apartments
                </Link>
              </li>
              <li>
                <Link to="/explore?category=villa" className="hover:text-white">
                  Private Villas
                </Link>
              </li>
              <li>
                <Link to="/explore?category=homestay" className="hover:text-white">
                  Local Homestays
                </Link>
              </li>
            </ul>
          </div>

          {/* Company & Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-light">
              Company &amp; Support
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link to="/info/about" className="hover:text-white">
                  About HOMILIFE
                </Link>
              </li>
              <li>
                <Link to="/info/contact" className="hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to="/info/help" className="hover:text-white">
                  Help Center
                </Link>
              </li>
              <li>
                <Link to="/info/terms" className="hover:text-white">
                  Terms and Conditions
                </Link>
              </li>
              <li>
                <Link to="/info/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/list-property" className="font-semibold text-brand-light hover:text-white">
                  Partner Registration
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-light">
              Hospitality Support
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-light" />
                <span>Jl. Jenderal Sudirman Kav. 52–53, Jakarta Selatan 12190, Indonesia</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-brand-light" />
                <span>+62 21 5080 9900 (24/7 Care)</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-brand-light" />
                <span>support@homilife.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-navy-light pt-8 text-xs text-slate-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} HOMILIFE Hospitality Indonesia. All rights reserved.</p>
          <p>Serving Indonesia &amp; expanding across Southeast Asia.</p>
        </div>
      </div>
    </footer>
  );
}
