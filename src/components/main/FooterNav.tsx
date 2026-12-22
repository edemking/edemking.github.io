import { ArrowUpRight } from "lucide-react";
import { Dotted } from "@/components/brand/Dot";
import Magnetic from "@/components/brand/Magnetic";
import CopyEmail from "@/components/main/CopyEmail";
import { displaySerif } from "@/lib/fonts";
import type { Profile, SiteConfig } from "@/content/types";

/**
 * The close of every page: one invitation, set large and ending in the
 * Devedem dot, with the dot itself as the button. Then the direct
 * details and the closing line.
 */
const FooterNav = ({
  parsedClass,
  profile,
  footerNote,
  contact,
}: {
  parsedClass: string;
  profile: Profile;
  footerNote: string;
  contact: SiteConfig["contact"];
}) => {
  const linkCls = "inline-flex items-center gap-1.5 transition-colors hover:text-brand";
  const question = contact.title.endsWith("?");
  return (
    <footer id="contact" className="group/footer scroll-mt-28 px-4 lg:px-20 pt-24 lg:pt-36 pb-10">
      <div className="grid items-center gap-12 border-t border-border pt-16 lg:grid-cols-12 lg:pt-24">
        <div className="lg:col-span-8">
          <h2 className={`${displaySerif.className} text-5xl sm:text-6xl lg:text-8xl leading-[1.02] text-balance`}>
            {question ? (
              <>
                {contact.title.slice(0, -1)}
                {/* The question answers to the button: it takes the brand colour while the button is in play. */}
                <span className="transition-colors duration-500 group-has-[.footer-cta:hover]/footer:text-brand group-has-[.footer-cta:focus-visible]/footer:text-brand">
                  ?
                </span>
              </>
            ) : (
              <Dotted text={contact.title} />
            )}
          </h2>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">{contact.body}</p>
        </div>
        <div className="lg:col-span-4 lg:justify-self-end">
          <Magnetic strength={0.4}>
            <a
              href={`mailto:${profile.email}`}
              className="footer-cta flex aspect-square w-40 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-end text-center text-lg text-white shadow-[0_20px_60px_-20px_rgba(124,61,253,0.7)] transition-transform duration-500 hover:scale-105 active:scale-[0.98] lg:w-48"
            >
              Get in touch
            </a>
          </Magnetic>
        </div>
      </div>

      <div className={`${parsedClass} mt-16 lg:mt-24 flex flex-col gap-8 text-sm lg:flex-row lg:items-end lg:justify-between`}>
        <ul className="flex flex-wrap gap-x-8 gap-y-3">
          <li className="flex items-center">
            <a href={`mailto:${profile.email}`} className={linkCls}>
              {profile.email}
            </a>
            <CopyEmail email={profile.email} />
          </li>
          <li>
            <a href={profile.phone.href} className={linkCls}>
              {profile.phone.display}
            </a>
          </li>
          {profile.social.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className={linkCls}>
                {s.label}
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
          {profile.cvPath && (
            <li>
              <a href={profile.cvPath} target="_blank" rel="noopener noreferrer" className={linkCls}>
                CV
                <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
                <span className="sr-only"> (PDF, opens in a new tab)</span>
              </a>
            </li>
          )}
        </ul>
        <p className="text-foreground">{footerNote}</p>
      </div>
    </footer>
  );
};

export default FooterNav;
