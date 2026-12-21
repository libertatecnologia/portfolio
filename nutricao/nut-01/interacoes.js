const menu = document.querySelector('.menu-compacto');
menu.addEventListener('click', evento => {
  if (evento.target === menu || evento.target.closest('a')) menu.open = false;
});
menu.addEventListener('keydown', evento => {
  if (evento.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
menu.addEventListener('focusout', evento => {
  if (evento.relatedTarget && !menu.contains(evento.relatedTarget)) menu.open = false;
});
