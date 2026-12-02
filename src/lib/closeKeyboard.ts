/* eslint-disable */
// @ts-nocheck
// Bjorns vraag 2/12 (zoals Ordo lists-v79): "actie uitgevoerd in de app = iPhone-toetsenbord sluiten".
// Op de iPhone krijgt een knop geen focus, dus na tikken op een knop/vakje bleef het tekstveld actief en het toetsenbord open.
// Nu: na elke actie (klik op iets dat geen tekst- of keuzeveld is, formulier versturen, Enter in een tekstveld) gaat de focus
// weg en sluit het toetsenbord. Ná de eigen code van die actie (setTimeout 0). Alleen op aanraakschermen; laptop ongewijzigd.
(function () {
  var touchUI = matchMedia('(pointer: coarse)');
  var isTyping = function (n) {
    return !!n && n.matches && (n.matches('textarea, [contenteditable], [contenteditable] *') ||
      (n.tagName === 'INPUT' && !/^(checkbox|radio|button|submit|reset|range|color|file|image)$/.test(n.type)));
  };
  var closeKeyboard = function () { setTimeout(function () { var a = document.activeElement; if (isTyping(a)) a.blur(); }, 0); };
  document.addEventListener('click', function (e) {
    if (!touchUI.matches || !isTyping(document.activeElement)) return;
    var t = e.target, lab = t.closest && t.closest('label'), ctrl = lab && lab.control, field = t.closest && t.closest('input, textarea, select, [contenteditable]');
    if ((field && (isTyping(field) || field.tagName === 'SELECT')) || (ctrl && (isTyping(ctrl) || ctrl.tagName === 'SELECT'))) return;
    closeKeyboard();
  });
  document.addEventListener('submit', function () { if (touchUI.matches) closeKeyboard(); });
  document.addEventListener('keydown', function (e) {
    if (touchUI.matches && e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'INPUT' && isTyping(e.target)) closeKeyboard();
  });
})();
