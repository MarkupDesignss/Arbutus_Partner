import React, { useState, isValidElement } from "react";
import { useParams } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  Linkedin,
  Mail,
  Globe2,
  BriefcaseBusiness,
  Users,
  ChartNoAxesCombined,
  FileText,
} from "lucide-react";
import { useGetMemberDirectoryByIdQuery } from "../../Redux/api/publicApiSlice";

/* ================= CONFIGURATION ================= */

// Set true only if the website navbar is position: fixed.
const NAVBAR_IS_FIXED = false;
const NAVBAR_HEIGHT = 64;
const DEFAULT_CONTACT_URL = "https://peartreecanada.com/contact-us/";

/* ================= MOTION ================= */

const EASE = [0.22, 1, 0.36, 1];

const heroStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.1 } },
};

const heroItem = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE } },
};

const Reveal = ({ children, className = "", delay = 0, x = 0, y = 28 }) => (
  <motion.div
    className={className}
    initial={{ opacity: 0, x, y }}
    whileInView={{ opacity: 1, x: 0, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ duration: 0.65, delay, ease: EASE }}
  >
    {children}
  </motion.div>
);

/* ================= ICONS ================= */

const XIcon = ({ size = 16, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

/* ================= HELPERS ================= */

const safeLink = (value) => {
  if (!value || typeof value !== "string") return null;
  const url = value.trim();
  if (/^(https?:\/\/|mailto:|tel:)/i.test(url)) return url;
  if (/^(?!javascript:)[\w.-]+\.[a-z]{2,}(?:[/?#].*)?$/i.test(url)) {
    return `https://${url}`;
  }
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  return null;
};

const socialLink = (social = {}, keys = []) => {
  const value = keys.map((key) => social?.[key]).find(Boolean);
  return safeLink(value);
};

const getDisplayText = (value) => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  return value?.name || value?.title || "";
};

const getContactLink = (social = {}, perspective = {}) => {
  const contact =
    perspective?.cta_url ||
    perspective?.cta_link ||
    perspective?.contact_url ||
    perspective?.contact_link ||
    social?.contact ||
    social?.contact_url ||
    social?.contact_link;

  if (contact) return safeLink(contact) || DEFAULT_CONTACT_URL;

  const email = social?.email || social?.contact_email;
  if (email) return `mailto:${email}`;

  return DEFAULT_CONTACT_URL;
};

const getExternalProps = (href) =>
  /^https?:\/\//i.test(href || "")
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

/* ================= SHARED STYLES ================= */

const FOCUS =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7bb2ff] focus-visible:ring-offset-2";

const DOT_DARK = {
  backgroundImage: "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
  backgroundSize: "22px 22px",
};

const DOT_LIGHT = {
  backgroundImage: "radial-gradient(rgba(36,95,200,0.10) 1px, transparent 1px)",
  backgroundSize: "24px 24px",
};

const Kicker = ({ children }) => (
  <div className="mb-4 flex items-center gap-3">
    <span className="h-[3px] w-10 rounded-full bg-gradient-to-r from-[#245fc8] to-[#7bb2ff]" />
    <span className="text-[13px] font-semibold text-[#3169cf]">{children}</span>
  </div>
);

const SectionHeading = ({ kicker, title, text }) => (
  <Reveal className="mb-12 max-w-2xl">
    <Kicker>{kicker}</Kicker>
    <h2 className="text-3xl font-bold leading-tight tracking-tight text-[#0f2239] sm:text-[40px]">{title}</h2>
    {text && <p className="mt-4 text-[15px] leading-7 text-slate-500 sm:text-base">{text}</p>}
  </Reveal>
);

const ActionButton = ({ icon: Icon, href, children, primary = false }) => {
  if (!href) return null;

  return (
    <motion.a
      href={href}
      {...getExternalProps(href)}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.96 }}
      className={`group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl px-5 py-2.5 text-[13px] font-semibold transition-colors ${FOCUS} ${
        primary
          ? "bg-gradient-to-br from-[#4a8bf5] to-[#2465d4] text-white shadow-lg shadow-blue-900/30"
          : "border border-white/20 bg-white/[0.07] text-white backdrop-blur hover:border-white/40 hover:bg-white/15"
      }`}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      <span>{children}</span>
      {primary && <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />}
    </motion.a>
  );
};

/* ================= HERO ================= */

const HeroSection = ({
  name,
  tagline,
  category,
  location,
  description,
  logoUrl,
  bannerUrl,
  socialLinks = {},
  perspective = {},
}) => {
  const twitterLink = socialLink(socialLinks, ["twitter", "twitter_url", "x", "x_url"]);
  const linkedinLink = socialLink(socialLinks, ["linkedin", "linkedin_url", "linkedIn", "linkedIn_url"]);
  const contactUrl = getContactLink(socialLinks, perspective);

  return (
    <section className="relative w-full overflow-hidden bg-[#0b1d33]">
      <div className="grid w-full grid-cols-1 lg:grid-cols-[46%_54%]">
        {/* Banner */}
        <div className="relative order-1 h-[320px] w-full min-w-0 overflow-hidden bg-[#dce7f2] sm:h-[440px] lg:order-2 lg:h-[680px]">
          {bannerUrl ? (
            <>
              <motion.img
                src={bannerUrl}
                alt={`${name || "Member"} banner`}
                initial={{ scale: 1.12, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 1.3, ease: EASE }}
                className="absolute inset-0 block h-full w-full object-cover object-top"
                loading="eager"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1d33]/70 via-transparent to-transparent lg:hidden" />
              <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-48 bg-gradient-to-r from-[#0b1d33] to-transparent lg:block" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0b1d33]/50 to-transparent" />
            </>
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1a3a63] to-[#0b1d33] text-[#7290b2]">
              <Globe2 size={80} strokeWidth={1} />
            </div>
          )}

          {location && (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.5 }}
              className="absolute bottom-5 right-5 hidden items-center gap-2 rounded-full border border-white/25 bg-[#0b1d33]/55 px-4 py-2 text-xs font-medium text-white backdrop-blur-md sm:inline-flex lg:bottom-8 lg:right-8"
            >
              <MapPin size={14} className="text-[#7bb2ff]" />
              {getDisplayText(location)}
            </motion.div>
          )}
        </div>

        {/* Content */}
        <div className="relative order-2 flex min-w-0 items-center overflow-hidden bg-gradient-to-br from-[#0b1d33] via-[#0e2742] to-[#133660] px-6 py-14 sm:px-10 sm:py-16 lg:order-1 lg:min-h-[680px] lg:px-12 xl:px-16">
          <div className="pointer-events-none absolute inset-0" style={DOT_DARK} />
          <motion.div
            animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute -left-24 -top-24 h-[380px] w-[380px] rounded-full bg-blue-500/15 blur-3xl"
          />
          <div className="pointer-events-none absolute -bottom-32 right-0 h-[300px] w-[300px] rounded-full bg-sky-400/10 blur-3xl" />

          <motion.div variants={heroStagger} initial="hidden" animate="show" className="relative z-10 w-full max-w-[600px]">
            <motion.div variants={heroItem} className="mb-8 flex flex-wrap items-center gap-3">
              {logoUrl && (
                <div className="flex min-h-[60px] max-w-[220px] items-center justify-center rounded-xl bg-white px-5 py-2.5 shadow-xl shadow-black/20 ring-1 ring-white/60">
                  <img src={logoUrl} alt={`${name || "Member"} logo`} className="max-h-[46px] max-w-[175px] object-contain" />
                </div>
              )}
              {tagline && (
                <span className="inline-flex items-center gap-2 rounded-full border border-[#7bb2ff]/40 bg-[#7bb2ff]/10 px-4 py-2 text-[11px] font-semibold tracking-[0.1em] text-[#cfe2ff]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#7bb2ff]" />
                  {tagline}
                </span>
              )}
            </motion.div>

            <motion.h1 variants={heroItem} className="max-w-[620px] break-words text-[34px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white sm:text-[42px] lg:text-[46px] xl:text-[54px]">
              {name}
            </motion.h1>

            {(category || location) && (
              <motion.div variants={heroItem} className="mt-6 flex flex-wrap items-center gap-3 text-[13px] font-medium text-blue-100">
                {category && (
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1.5 ring-1 ring-white/10">
                    <BriefcaseBusiness size={15} className="text-[#7bb2ff]" />
                    {getDisplayText(category)}
                  </span>
                )}
                {location && (
                  <span className="inline-flex items-center gap-2 rounded-lg bg-white/[0.07] px-3 py-1.5 ring-1 ring-white/10 sm:hidden">
                    <MapPin size={15} className="text-[#7bb2ff]" />
                    {getDisplayText(location)}
                  </span>
                )}
              </motion.div>
            )}

            {description && (
              <motion.p variants={heroItem} className="mt-7 max-w-[540px] border-l-2 border-[#7bb2ff]/50 pl-5 text-[15px] leading-[1.85] text-[#d4dfeb] sm:text-base">
                {description}
              </motion.p>
            )}

            <motion.div variants={heroItem} className="mt-9 flex flex-wrap items-center gap-3">
              <ActionButton href={twitterLink} icon={XIcon}>Twitter</ActionButton>
              <ActionButton href={linkedinLink} icon={Linkedin}>LinkedIn</ActionButton>
              <ActionButton href={contactUrl} icon={Mail} primary>Contact Us</ActionButton>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

/* ================= EXPERTISE ================= */

const ICON_STYLES = [
  { icon: BriefcaseBusiness },
  { icon: Users },
  { icon: ChartNoAxesCombined },
];

const NetworkArt = ({ className }) => (
  <svg
    className={`pointer-events-none absolute ${className}`}
    viewBox="0 0 320 320"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.2"
    aria-hidden="true"
    focusable="false"
  >
    <motion.path
      d="M40 70 130 40 200 120 110 160 40 70M200 120l80-40M200 120l30 110-120-70-50 110 170-40"
      initial={{ pathLength: 0 }}
      whileInView={{ pathLength: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 2.2, ease: "easeInOut" }}
    />
    {[
      [40, 70, 6], [130, 40, 4], [200, 120, 9], [110, 160, 5],
      [280, 80, 5], [230, 230, 7], [60, 270, 4],
    ].map(([cx, cy, r]) => (
      <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill="#f4f7fc" />
    ))}
    <circle cx="200" cy="120" r="22" strokeDasharray="3 6" />
  </svg>
);

const ExpertiseSection = ({ expertises = [] }) => {
  if (!Array.isArray(expertises) || !expertises.length) return null;

  return (
    <section className="relative overflow-hidden bg-[#f4f7fc] py-16 sm:py-20 lg:py-24">
      <div className="pointer-events-none absolute inset-0" style={DOT_LIGHT} />
      <NetworkArt className="-left-24 -top-16 w-64 text-[#235e68] opacity-[0.14] sm:-left-10 sm:w-80" />
      <NetworkArt className="-bottom-20 -right-24 w-72 rotate-180 text-[#235e68] opacity-[0.12] sm:-right-10 sm:w-96" />

      <svg
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 w-full text-[#235e68] sm:h-44"
        viewBox="0 0 1440 180"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M0 110C240 40 480 180 760 110S1200 30 1440 90V180H0Z" fill="currentColor" opacity="0.05" />
        <path d="M0 140C300 80 560 190 880 130S1260 80 1440 130" fill="none" stroke="currentColor" opacity="0.14" />
      </svg>

      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading
          kicker="What sets us apart"
          title="Expertise & Opportunities"
          text="Explore the strengths, strategies and opportunities within our partner network."
        />

        <div className="grid grid-cols-1 items-stretch gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {expertises.map((item, index) => {
            const Icon = ICON_STYLES[index % ICON_STYLES.length]?.icon;
            const apiIcon = item?.icon_url || item?.icon || null;
            const hasImage = typeof apiIcon === "string" && Boolean(apiIcon.trim());
            const title = item?.title || item?.name || "";
            const description = item?.description || item?.text || "";

            return (
              <Reveal key={item?.id ?? index} delay={(index % 3) * 0.12} className="h-full">
                <article className="group relative flex h-full min-w-0 flex-col items-center overflow-hidden rounded-2xl border border-[#e1e7ef] bg-white px-6 py-8 text-center shadow-[0_4px_18px_rgba(30,41,59,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#b9cbd2] hover:shadow-[0_14px_34px_rgba(35,94,104,0.12)] motion-reduce:transform-none motion-reduce:transition-none sm:px-8 sm:py-9">
                  <svg
                    className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 text-[#235e68] opacity-10 transition-all duration-500 group-hover:scale-125 group-hover:opacity-25"
                    viewBox="0 0 100 100"
                    fill="none"
                    stroke="currentColor"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <circle cx="50" cy="50" r="22" />
                    <circle cx="50" cy="50" r="35" />
                    <circle cx="50" cy="50" r="48" />
                  </svg>

                  <div className="relative mb-4 flex h-16 w-full items-center justify-center">
                    {hasImage ? (
                      <img src={apiIcon} alt={title} loading="lazy" className="max-h-[58px] w-auto max-w-[128px] object-contain" />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e8f2f4] text-[#235e68] ring-4 ring-[#f4f9fa] transition-colors duration-300 group-hover:bg-[#235e68] group-hover:text-white [&>svg]:h-7 [&>svg]:w-7">
                        {isValidElement(Icon) ? Icon : Icon ? <Icon className="h-7 w-7" aria-hidden="true" /> : null}
                      </div>
                    )}
                  </div>

                  <h3 className="relative text-lg font-semibold leading-snug text-[#1b3044] sm:text-[19px]">{title}</h3>
                  <p className="relative mx-auto mt-3 max-w-[44ch] whitespace-pre-line break-words text-[14px] leading-6 text-[#546477] sm:text-[15px]">
                    {description}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};

/* ================= PERSPECTIVE ================= */

const PerspectiveSection = ({ perspective = {}, socialLinks = {} }) => {
  if (!perspective?.title) return null;

  const images = Array.isArray(perspective?.images) ? perspective.images : [];
  const image = images[0] || null;
  const ctaUrl = getContactLink(socialLinks, perspective);

  return (
    <section className="overflow-hidden bg-white py-20 sm:py-24 lg:py-28">
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-12">
        <Reveal x={-50} y={0} className="relative mx-3 sm:mx-0">
          <div className="absolute -bottom-4 -left-4 h-full w-full rounded-[28px] border-2 border-[#bcd3f7] sm:-bottom-6 sm:-left-6" />
          <div className="absolute -right-6 -top-6 hidden h-28 w-28 rounded-full bg-[#eaf2ff] sm:block" />
          <div className="relative overflow-hidden rounded-[28px] bg-[#e8eff8] shadow-[0_30px_70px_rgba(25,48,76,0.18)]">
            <div className="aspect-[5/4]">
              {image ? (
                <img src={image} alt={perspective.title} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
              ) : (
                <div className="flex h-full items-center justify-center text-[#6a8ebd]">
                  <Globe2 size={80} strokeWidth={1} />
                </div>
              )}
            </div>
          </div>
        </Reveal>

        <Reveal x={50} y={0} delay={0.15}>
          <Kicker>{perspective?.label || "Our Perspective"}</Kicker>
          <h2 className="text-3xl font-bold leading-[1.15] tracking-tight text-[#0f2239] sm:text-[40px]">{perspective.title}</h2>
          {perspective.description && (
            <p className="mt-6 max-w-[560px] whitespace-pre-line text-base leading-[1.9] text-[#5a6b7f]">
              {perspective.description}
            </p>
          )}
          <a
            href={ctaUrl}
            {...getExternalProps(ctaUrl)}
            className={`group mt-9 inline-flex items-center gap-3 rounded-xl bg-gradient-to-br from-[#2d6fe0] to-[#194da8] px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${FOCUS}`}
          >
            {perspective?.cta_text || "Contact Us"}
            <ArrowRight size={17} className="transition-transform duration-200 group-hover:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
};

/* ================= ARTICLES ================= */

const ArticleCard = ({ article }) => {
  const {
    image_url,
    image_badge,
    title,
    published_date_formatted,
    source_name,
    source_logo,
    category,
    media_type,
    insight_topic,
    format_url,
  } = article;

  const tags = [getDisplayText(category), getDisplayText(insight_topic)].filter(Boolean);
  const articleUrl = safeLink(format_url);
  const isPdf = media_type === "pdf";

  const content = (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[#e3eaf5] bg-white shadow-[0_8px_30px_rgba(23,51,86,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-blue-200 hover:shadow-[0_24px_60px_rgba(23,51,86,0.13)]">
      <div className="relative aspect-[16/9] overflow-hidden bg-[#eaf0f8]">
        {image_url ? (
          <img src={image_url} alt={title || "Article"} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#eaf2ff] to-[#dbe7f7] text-[#7b99c1]">
            {isPdf ? <FileText size={44} strokeWidth={1.4} /> : <Globe2 size={44} strokeWidth={1.4} />}
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1d33]/30 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {image_badge && (
          <span className="absolute left-4 top-4 rounded-full bg-[#0f2a4a]/90 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
            {image_badge}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-[#718197]">
          {published_date_formatted && <span>{published_date_formatted}</span>}
          {source_logo ? (
            <img src={source_logo} alt={source_name || "Source"} className="max-h-5 max-w-24 object-contain" />
          ) : source_name ? (
            <span className={isPdf ? "rounded-md bg-[#173b65] px-2 py-1 text-[11px] text-white" : "font-semibold text-[#d71920]"}>
              {source_name}
            </span>
          ) : null}
        </div>

        <h3 className="text-[17px] font-bold leading-[1.5] text-[#10253d] transition-colors group-hover:text-[#245fc8]">{title}</h3>

        {tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <span key={index} className="rounded-full bg-[#eef4ff] px-3 py-1 text-[11px] font-medium text-[#2d65bb]">{tag}</span>
            ))}
          </div>
        )}

        {articleUrl && (
          <div className="mt-auto flex items-center justify-between border-t border-[#edf1f7] pt-5 text-[13px] font-semibold text-[#2766d0]">
            <span className="mt-5">Read article</span>
            <span className="mt-5 flex h-8 w-8 items-center justify-center rounded-full bg-[#eaf2ff] transition-all duration-300 group-hover:bg-[#2766d0] group-hover:text-white">
              <ArrowUpRight size={15} />
            </span>
          </div>
        )}
      </div>
    </article>
  );

  if (!articleUrl) return content;

  return (
    <a href={articleUrl} {...getExternalProps(articleUrl)} className={`block h-full rounded-3xl ${FOCUS}`}>
      {content}
    </a>
  );
};

const ArticlesSection = ({ posts = [] }) => {
  const [visibleCount, setVisibleCount] = useState(9);

  if (!Array.isArray(posts) || !posts.length) return null;

  const visibleArticles = posts.slice(0, visibleCount);

  const handleLoadMore = () => {
    setVisibleCount((current) => Math.min(current + 3, posts.length));
  };

  return (
    <section className="relative overflow-hidden bg-[#f4f7fc] py-20 sm:py-24 lg:py-28">
      <div className="pointer-events-none absolute inset-0" style={DOT_LIGHT} />
      <div className="relative mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
        <SectionHeading kicker="Insights & updates" title="Latest Articles" />

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {visibleArticles.map((article, index) => (
            <Reveal key={article?.id || index} delay={(index % 3) * 0.12} className="h-full">
              <ArticleCard article={article} />
            </Reveal>
          ))}
        </div>

        {visibleCount < posts.length && (
          <div className="mt-12 text-center">
            <motion.button
              type="button"
              onClick={handleLoadMore}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.96 }}
              className={`rounded-xl border border-[#b9cbed] bg-white px-8 py-3.5 text-sm font-semibold text-[#245fc8] shadow-sm transition-colors hover:border-[#245fc8] hover:bg-[#245fc8] hover:text-white ${FOCUS}`}
            >
              Load more articles
            </motion.button>
          </div>
        )}
      </div>
    </section>
  );
};

/* ================= LOADING ================= */

const LoadingSkeleton = () => (
  <div className="min-h-[70vh] w-full animate-pulse bg-[#f4f7fc]" role="status" aria-label="Loading member">
    <div className="grid lg:grid-cols-[46%_54%]">
      <div className="space-y-5 bg-[#0e2742] px-10 py-20">
        <div className="h-14 w-52 rounded-xl bg-white/15" />
        <div className="h-12 w-4/5 rounded-lg bg-white/15" />
        <div className="h-4 w-3/5 rounded bg-white/10" />
        <div className="h-4 w-2/5 rounded bg-white/10" />
        <div className="flex gap-3 pt-4">
          <div className="h-11 w-28 rounded-xl bg-white/10" />
          <div className="h-11 w-28 rounded-xl bg-white/10" />
          <div className="h-11 w-36 rounded-xl bg-blue-500/30" />
        </div>
      </div>
      <div className="min-h-[320px] bg-[#dce7f2] lg:min-h-[600px]" />
    </div>
  </div>
);

/* ================= MAIN ================= */

const FieraRealEstate = () => {
  const { id } = useParams();

  const {
    data: response,
    isLoading,
    isError,
    error,
  } = useGetMemberDirectoryByIdQuery(id, { skip: !id });

  if (isLoading) return <LoadingSkeleton />;

  if (isError) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center px-5 text-center">
        <div className="max-w-md rounded-2xl border border-red-100 bg-red-50 px-8 py-6 text-red-600">
          {error?.data?.message || "Failed to load member."}
        </div>
      </div>
    );
  }

  const member = response?.data;

  if (!member) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-500">
        Member not found.
      </div>
    );
  }

  const {
    name,
    tagline,
    category,
    location,
    description,
    logo_url,
    banner_url,
    social_links = {},
    expertises = [],
    perspective = {},
    posts = [],
  } = member;

  return (
    <MotionConfig reducedMotion="user">
      <main
        key={id}
        className="fiera-real-estate-page min-h-screen bg-white text-[#3d474d] antialiased"
        style={{ paddingTop: NAVBAR_IS_FIXED ? `${NAVBAR_HEIGHT}px` : undefined }}
      >
        <HeroSection
          name={name}
          tagline={tagline}
          category={category}
          location={location}
          description={description}
          logoUrl={logo_url}
          bannerUrl={banner_url}
          socialLinks={social_links}
          perspective={perspective}
        />
        <ExpertiseSection expertises={expertises} />
        <PerspectiveSection perspective={perspective} socialLinks={social_links} />
        <ArticlesSection posts={posts} />
      </main>
    </MotionConfig>
  );
};

export default FieraRealEstate;
