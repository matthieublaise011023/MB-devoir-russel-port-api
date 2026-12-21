// ============================================================
// src/public/js/confirm.js — Confirmation avant suppression
// ============================================================

// Le script est chargé en fin de <body>, donc le DOM est déjà prêt.
// On attache directement les listeners aux formulaires présents.
document.querySelectorAll('form.confirm-delete').forEach((form) => {
  form.addEventListener('submit', (e) => {
    const ok = confirm('Supprimer cet élément ?');
    if (!ok) {
      e.preventDefault();
    }
  });
});