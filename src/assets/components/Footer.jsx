import { Link } from "react-router-dom";
import { MapPin, Phone } from "lucide-react";
import { FaFacebookF, FaWhatsapp } from "react-icons/fa";
import { categories, categoryUrl } from "../../utils/catalog";
import { whatsappUrl } from "../../utils/contact";
import Brand from "./Brand";

export default function Footer() {
  return (
    <footer className="bg-secondary text-dark-muted">
      <div className="page-shell">
        <div className="grid gap-6 border-b border-surface/10 py-10 md:grid-cols-2 md:items-center md:gap-12">
          <div>
            <h2 className="text-xl font-semibold text-inverse">
              Keep your setup one step ahead.
            </h2>
            <p className="mt-2 text-sm text-dark-subtle">
              Ask about new arrivals, availability, and the right tech for you.
            </p>
          </div>
          <div>
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-control bg-surface px-5 py-3 text-sm font-semibold text-secondary hover:bg-surface-hover"
            >
              <FaWhatsapp size={23} className="text-whatsapp" aria-hidden="true" />
              Chat with us on WhatsApp
            </a>
          </div>
        </div>
        <div className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.7fr_0.8fr_1.2fr]">
          <div>
            <Brand />
            <p className="mt-5 max-w-xs text-sm leading-7 text-dark-subtle">
              A better day starts with the right tech. Find your next upgrade at
              Digital Office System.
            </p>
            <div className="mt-5 flex items-center gap-3">
              <a
                href="https://www.facebook.com/santoshjanakbhusal"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-11 items-center justify-center rounded-lg bg-surface text-facebook hover:bg-surface-hover"
                aria-label="Digital Office System on Facebook (opens in a new tab)"
              >
                <FaFacebookF size={16} aria-hidden="true" />
              </a>
              <a
                href={whatsappUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex size-11 items-center justify-center rounded-lg bg-surface text-whatsapp hover:bg-surface-hover"
                aria-label="Chat with Digital Office System on WhatsApp at +977 9840350822 (opens in a new tab)"
              >
                <FaWhatsapp size={23} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-inverse">Explore</h2>
            <ul className="space-y-1 text-sm">
              <li>
                <Link
                  to="/"
                  className="inline-flex min-h-9 items-center hover:text-inverse"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/#products"
                  className="inline-flex min-h-9 items-center hover:text-inverse"
                >
                  All products
                </Link>
              </li>
              <li>
                <Link
                  to="/#faqs"
                  className="inline-flex min-h-9 items-center hover:text-inverse"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  to="/myaccount"
                  className="inline-flex min-h-9 items-center hover:text-inverse"
                >
                  My account
                </Link>
              </li>
              <li>
                <Link
                  to="/cart"
                  className="inline-flex min-h-9 items-center hover:text-inverse"
                >
                  Shopping cart
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="mb-4 text-sm font-semibold text-inverse">
              Shop by category
            </h2>
            <ul className="space-y-1 text-sm">
              {categories.map((category) => (
                <li key={category}>
                  <Link
                    to={categoryUrl(category)}
                    className="inline-flex min-h-9 items-center hover:text-inverse"
                  >
                    {category === "Mouse" ? "Mice" : category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div id="contact">
            <h2 className="mb-5 text-sm font-semibold text-inverse">
              Let's talk tech
            </h2>
            <address className="space-y-4 text-sm leading-7 not-italic">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Digital Office System, Saheedchowk, Narayangarh, Bharatpur, Nepal")}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Find Digital Office System at Saheedchowk, Narayangarh, Bharatpur, Nepal on Google Maps (opens in a new tab)"
                className="flex min-h-11 items-start gap-3 rounded-lg hover:text-inverse"
              >
                <MapPin
                  size={18}
                  className="mt-1 shrink-0"
                  aria-hidden="true"
                />
                <span>
                  Saheedchowk, Narayangarh,
                  <br />
                  Bharatpur, Nepal
                </span>
              </a>
              <div className="flex items-start gap-3">
                <Phone
                  size={17}
                  className="mt-3 shrink-0 text-dark-muted"
                  aria-hidden="true"
                />
                <div>
                  <a
                    href="tel:+9779840350822"
                    className="flex min-h-11 items-center gap-2 hover:text-inverse"
                  >
                    +977 9840350822
                  </a>
                  <a
                    href="tel:+9779840350742"
                    className="flex min-h-11 items-center gap-2 hover:text-inverse"
                  >
                    +977 9840350742
                  </a>
                </div>
              </div>
            </address>
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-surface/10 py-6 text-[11px] text-dark-subtle sm:flex-row">
          <p>
            © {new Date().getFullYear()} Digital Office System. All rights
            reserved.
          </p>
          <p>Built around your next possibility.</p>
        </div>
      </div>
    </footer>
  );
}
