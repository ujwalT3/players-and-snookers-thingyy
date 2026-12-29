/**
 * Centralized Configuration — Update your branding, logo, links, and timers here.
 * Everything across the promo flow, coupon screen, and /qr poster reads from this file.
 */
export const config = {
  cafeName: 'PLAYERS & SNOOKERS',
  // Logo stored in `public/logo.jpg`
  logoUrl: '/logo.jpg',
  tagline: 'EXPLORE THE GAMER IN U',
  discountText: '10% OFF YOUR SESSION',
  shortDiscount: '10% OFF',
  discountPercent: 10,
  couponPrefix: 'GG10',
  // Must match "Coupon Secret" in the Players & Snookers Desktop App Settings
  couponSecret: 'PS-PLAYERS-SNOOKERS-10OFF-2026-V1',
  couponGraceMinutes: 5,

  // Anti-screenshot redemption window & repeat-claim cooldown
  redemptionMinutes: 15,
  cooldownHours: 24,

  // Quests required to unlock the coupon
  tasks: [
    {
      id: 'google-review',
      title: 'Google Maps Review',
      label: 'Leave an honest review on Google Maps',
      url: 'https://maps.app.goo.gl/6xTkuvaQQUgvNWKs7',
      timerSeconds: 12,
      icon: 'map-pin',
      cta: 'Open Maps',
      accent: 'cyan',
    },
    {
      id: 'instagram-page',
      title: 'Follow on Instagram',
      label: 'Visit & follow @playersandsnookers on Instagram',
      url: 'https://www.instagram.com/playersandsnookers?utm_source=ig_web_button_share_sheet&fqnt=ZDNlZDc0MzIxNw==',
      timerSeconds: 10,
      icon: 'instagram',
      cta: 'Open Profile',
      accent: 'purple',
    },
    {
      id: 'instagram-reel-1',
      title: 'Watch Instagram Reel #1',
      label: 'Watch our latest Instagram Reel',
      url: 'https://www.instagram.com/reel/Dd0YFoZSqxs/?utm_source=ig_web_copy_link&fqnt=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
      timerSeconds: 15,
      icon: 'film',
      cta: 'Watch Reel 1',
      accent: 'pink',
    },
    {
      id: 'instagram-reel-2',
      title: 'Watch Instagram Reel #2',
      label: 'Watch our featured Instagram Reel',
      url: 'https://www.instagram.com/reel/Dd0P9pXyuFC/?utm_source=ig_web_copy_link&evlk=MzRlODBiNWFlZA==&avpt=MzRlODBiNWFlZA==',
      timerSeconds: 15,
      icon: 'film',
      cta: 'Watch Reel 2',
      accent: 'pink',
    },
  ],

  // Poster copy for the hidden /qr route
  poster: {
    headline: 'SCAN TO UNLOCK',
    subheadline: 'Complete quick quests in under a minute & show your live pass at the counter.',
    footerNote: 'One reward per phone every 24 hours • Live screen required',
  },
};

export default config;
