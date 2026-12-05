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
  const update = () => {
    document.body.classList.toggle('hero-visible', bannerHero.getBoundingClientRect().bottom > 140);
  };
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
}
