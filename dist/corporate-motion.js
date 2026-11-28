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
