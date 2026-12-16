// Site de DT-Launcher : menu mobile, fenêtre de téléchargement, infos de la dernière version.
// Sans JavaScript, tout reste lisible et les boutons téléchargent quand même.

const all = (selector) => document.querySelectorAll(selector);

// --- Menu mobile --------------------------------------------------------------
const burger = document.querySelector('.burger');
const setMenu = (open) => {
  burger.setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('menu-open', open);
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
for (const a of all('#menu a')) a.addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});

// --- Fenêtre « Téléchargement démarré » ---------------------------------------
// Le lien télécharge normalement ; on affiche seulement la suite à donner.
const modal = document.getElementById('modal');
for (const a of all('[data-download]')) a.addEventListener('click', () => modal.showModal());
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.close(); // clic à côté de la fenêtre
});

// --- Copie de l'empreinte -----------------------------------------------------
for (const button of all('[data-copy]')) {
  button.addEventListener('click', async () => {
    const label = button.querySelector('em');
    try {
      await navigator.clipboard.writeText(button.querySelector('code').textContent);
      label.textContent = 'Copié';
    } catch {
      label.textContent = 'Échec';
    }
    setTimeout(() => (label.textContent = 'Copier'), 2000);
  });
}

// --- Dernière version publiée -------------------------------------------------
// Les valeurs écrites dans la page servent de secours si GitHub ne répond pas.
async function refreshRelease() {
  const res = await fetch('https://api.github.com/repos/KynoxxI/DT-Launcher/releases/latest');
  if (!res.ok) return;
  const release = await res.json();
  const exe = release.assets?.find((a) => a.name === 'DT-Launcher.exe');
  const sha = /^sha256:([0-9a-f]{64})$/.exec(exe?.digest ?? '')?.[1];
  if (!/^v\d+(\.\d+)+$/.test(release.tag_name) || !sha) return; // tout ou rien
  for (const el of all('[data-version]')) el.textContent = release.tag_name;
  for (const el of all('[data-size]')) el.textContent = `${Math.round(exe.size / 1e6)} Mo`;
  for (const el of all('[data-sha]')) el.textContent = sha;
}
refreshRelease().catch(() => {});
