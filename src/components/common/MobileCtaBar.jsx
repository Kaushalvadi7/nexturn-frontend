import { Link, useLocation } from "react-router-dom";
import { useContactInfo } from "./contactInfo";

// Sticky conversion bar for phones: the two primary actions are always one tap away.
// Hidden on the contact page, where the quote form is the page itself.
const MobileCtaBar = () => {
  const { pathname } = useLocation();
  const { hrefs } = useContactInfo();

  if (pathname.startsWith("/contact-us")) return null;

  return (
    <div
      className="md:hidden fixed inset-x-0 bottom-0 z-[80] flex gap-2 border-t border-slate-200 bg-white/95 px-3 pt-2 backdrop-blur shadow-[0_-8px_24px_rgb(15_28_46/0.08)]"
      style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom))" }}
    >
      {hrefs.whatsapp ? (
        <a
          href={hrefs.whatsapp}
          target="_blank"
          rel="noreferrer"
          className="btn flex-1 bg-[#25D366] text-white hover:bg-[#22bf5c]"
        >
          WhatsApp
        </a>
      ) : null}
      <Link to="/contact-us#quote-form" className="btn btn-primary flex-[1.4]">
        Request Quote
      </Link>
    </div>
  );
};

export default MobileCtaBar;
