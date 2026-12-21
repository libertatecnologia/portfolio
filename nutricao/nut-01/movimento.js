const preferencia = matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window) {
  const entrada = new IntersectionObserver(registros => {
    for (const registro of registros) {
      if (!registro.isIntersecting) continue;
      entrada.unobserve(registro.target);
      if (preferencia.matches) continue;
      registro.target.animate(
        [{opacity:.78,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],
        {duration:600,easing:'ease-out'},
      );
    }
  }, {threshold:.12});
  for (const item of document.querySelectorAll('[data-entrada]')) entrada.observe(item);
}
