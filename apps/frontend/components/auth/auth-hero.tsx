import { BrandMark } from "@/components/ui/brand-mark";
import "@/scss/components/auth/auth-hero.scss";

export function AuthHero() {
  return (
    <section className="auth_hero" aria-label="Kindred">
      <svg className="auth_hero_ridges" viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true">
        <path
          className="auth_hero_ridge_far"
          d="M0 170 L90 110 L170 160 L260 70 L350 150 L440 90 L520 140 L600 100 L600 300 L0 300 Z"
        />
        <path
          className="auth_hero_ridge_mid"
          d="M0 210 L110 150 L200 200 L300 130 L390 190 L480 150 L600 200 L600 300 L0 300 Z"
        />
        <path
          className="auth_hero_ridge_near"
          d="M0 250 L130 200 L240 240 L340 195 L450 235 L600 215 L600 300 L0 300 Z"
        />
      </svg>
      <div className="auth_hero_top">
        <BrandMark />
        <span className="auth_hero_badge">Join Kindred</span>
      </div>
      <p className="auth_hero_headline">Discover, connect and express yourself.</p>
      <p className="auth_hero_tagline">Reactions, messages and notifications, live as they happen.</p>
    </section>
  );
}
