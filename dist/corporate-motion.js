if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const sections = document.querySelectorAll(
    '.company > *, #products .section-heading, .catalogue article, ' +
    '.capability-layout > *, .steps li, .contact .split > *, .enquiry-layout > *'
  );
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      entry.target.classList.add('reveal-in');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px 36px 0px' });

  sections.forEach((section) => observer.observe(section));
}

// Home page: the banner shows the full logo, so hide the header logo until the banner scrolls away.
const bannerHero = document.querySelector('.bn-full');
if (bannerHero) {
  // Hide the header logo while the hero's own full logo is on screen, so it never shows twice.
  const heroLogo = bannerHero.querySelector('.bn-logo');
  const header = document.querySelector('.header');
  const update = () => {
    const logoShown = heroLogo && heroLogo.offsetParent !== null;
    const edge = (logoShown ? heroLogo : bannerHero).getBoundingClientRect().bottom;
    const headerBottom = header ? header.getBoundingClientRect().bottom : 140;
    document.body.classList.toggle('hero-visible', edge > headerBottom);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
