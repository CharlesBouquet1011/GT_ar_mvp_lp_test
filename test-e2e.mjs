import puppeteer from 'puppeteer-core';
import { createServer } from 'vite';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const BROWSER_PATH = fs.existsSync(EDGE_PATH) ? EDGE_PATH : CHROME_PATH;

const PORT = 5174;
const BASE_URL = `http://localhost:${PORT}`;
const PROFILE_DIR = path.resolve(process.cwd(), '.test-browser-profile-' + Date.now());

async function runE2ETest() {
  console.log('🚀 Démarrage du test E2E et validation du parcours utilisateur...');

  // 1. Démarrer Vite dev server directement via l'API JavaScript native
  console.log(`⏳ Initialisation du serveur Vite sur le port ${PORT}...`);
  const viteServer = await createServer({
    server: { port: PORT, strictPort: true },
    logLevel: 'error',
  });
  await viteServer.listen();
  console.log(`✅ Serveur Vite prêt et à l'écoute sur ${BASE_URL}`);

  let browser;
  try {
    // 2. Lancer Browser headless avec un profil isolé
    console.log(`🌐 Lancement de ${BROWSER_PATH}...`);
    browser = await puppeteer.launch({
      executablePath: BROWSER_PATH,
      headless: 'new',
      userDataDir: PROFILE_DIR,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-gpu',
        '--disable-dev-shm-usage',
        '--no-first-run',
        '--no-default-browser-check',
        '--window-size=1280,900',
      ],
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 900 });

    const consoleErrors = [];
    const pageErrors = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
        console.error(`[Browser Console Error]`, msg.text());
      }
    });

    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
      console.error(`[Browser Uncaught Error]`, err.message);
    });

    await page.evaluateOnNewDocument(() => {
      localStorage.setItem('virtuohost_analytics_events_v1', '[]');
      localStorage.setItem('virtuohost_leads_v1', '[]');
      localStorage.setItem('virtuohost_session_id', 'legacy');
      window.__virtuohostAnalyticsEventNames = [];
      window.addEventListener('virtuohost_analytics_event', (event) => {
        if (event.detail?.name) {
          window.__virtuohostAnalyticsEventNames.push(event.detail.name);
        }
      });
    });

    // -------------------------------------------------------------
    // ÉTAPE 1 : Chargement de la page d'accueil (/)
    // -------------------------------------------------------------
    console.log('\n--- 1. TEST PAGE ACCUEIL (/) ---');
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });

    const initialTrackingStorageKeys = await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => /analytics|leads|session/i.test(key))
    );
    if (initialTrackingStorageKeys.length > 0) {
      throw new Error(`Clés locales de suivi inattendues au chargement : ${initialTrackingStorageKeys.join(', ')}`);
    }

    const pageTitle = await page.title();
    console.log(`Titre de page: "${pageTitle}"`);
    if (!pageTitle.includes('Aurelia XR')) {
      throw new Error(`Titre incorrect: ${pageTitle}`);
    }

    const heroHeadline = await page.$eval('h1', (el) => el.innerText);
    console.log(`Titre Hero détecté: "${heroHeadline.replace(/\n/g, ' ')}"`);

    // Vérifier présence de la simulation SVG AR
    const svgSim = await page.$('svg');
    if (!svgSim) throw new Error("Simulation AR SVG absente de la page");
    console.log('✅ Simulation AR SVG bien détectée et rendue sur la page.');
    const desktopDescriptionOverflow = await page.$eval(
      '#method > div > div:nth-child(2) > div:nth-child(2)',
      (el) => getComputedStyle(el).overflowY
    );
    if (desktopDescriptionOverflow !== 'visible') {
      throw new Error(`Défilement interne inattendu sur grand écran : ${desktopDescriptionOverflow}`);
    }
    const tableCanvas = await page.$eval('#physicalItems', (el) => {
      const bounds = el.getBBox();
      return { opacity: Number(getComputedStyle(el).opacity), width: bounds.width, height: bounds.height };
    });
    if (tableCanvas.opacity < 0.6 || tableCanvas.width === 0 || tableCanvas.height === 0) {
      throw new Error(`Simulation AR trop sombre ou vide : ${JSON.stringify(tableCanvas)}`);
    }

    // -------------------------------------------------------------
    // ÉTAPE 2 : Simulation du scroll sur le showcase (Section #method)
    // -------------------------------------------------------------
    console.log('\n--- 2. TEST SIMULATION SCROLL SUR SHOWCASE ---');
    const methodSection = await page.$('#method');
    if (!methodSection) throw new Error("Section #method introuvable");

    console.log('Simulation du défilement progressif (0% -> 100%)...');
    const scrollBox = await methodSection.boundingBox();
    const startY = scrollBox.y;
    const totalHeight = scrollBox.height;

    // Scroll pas à pas
    for (let pct = 0.25; pct <= 1.0; pct += 0.25) {
      const targetScroll = startY + totalHeight * pct;
      await page.evaluate((y) => window.scrollTo(0, y), targetScroll);
      await new Promise((r) => setTimeout(r, 200));
      console.log(`  Scroll à ${pct * 100}% effectué`);
    }
    console.log('✅ Défilement scroll-scrubbing validé.');

    // -------------------------------------------------------------
    // ÉTAPE 3 : Clic sur "Get Now" et redirection vers /plans
    // -------------------------------------------------------------
    console.log('\n--- 3. TEST CLIC "GET NOW" -> /plans ---');
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 200));

    // Trouver le bouton Get Now principal du hero
    const getNowBtn = await page.$('button[data-testid="hero-get-now"]');
    if (!getNowBtn) throw new Error("Bouton Get Now hero introuvable");

    await getNowBtn.click();
    await page.waitForFunction(() => window.location.pathname === '/plans', { timeout: 5000 });

    const currentUrl1 = await page.evaluate(() => window.location.pathname);
    console.log(`URL courante: ${currentUrl1}`);
    if (currentUrl1 !== '/plans') {
      throw new Error(`Échec de navigation vers /plans, URL: ${currentUrl1}`);
    }
    console.log('✅ Redirection vers /plans réussie.');

    // -------------------------------------------------------------
    // ÉTAPE 4 : Sélection d'un plan et redirection vers /coming-soon
    // -------------------------------------------------------------
    console.log('\n--- 4. TEST SÉLECTION PLAN -> /coming-soon ---');
    // Sur /plans, cliquer sur le bouton Select Plan École
    const schoolBtn = await page.$('button[data-testid="select-plan-school"]');
    if (!schoolBtn) throw new Error("Bouton de sélection du plan School introuvable");

    await schoolBtn.click();
    await page.waitForFunction(() => window.location.pathname === '/coming-soon', { timeout: 5000 });

    const currentUrl2 = await page.evaluate(() => window.location.pathname + window.location.search);
    console.log(`URL courante: ${currentUrl2}`);
    if (!currentUrl2.includes('/coming-soon') || !currentUrl2.includes('plan=school')) {
      throw new Error(`Échec de navigation vers /coming-soon?plan=school, URL: ${currentUrl2}`);
    }
    console.log('✅ Redirection vers /coming-soon?plan=school réussie.');

    // -------------------------------------------------------------
    // ÉTAPE 5 : Remplissage et soumission du formulaire waitlist
    // -------------------------------------------------------------
    console.log('\n--- 5. TEST SOUMISSION FORMULAIRE LISTE D\'ATTENTE ---');
    await page.waitForSelector('#email');
    const frenchConsentNotice = await page.$eval('form > p', (element) => element.innerText);
    if (!frenchConsentNotice.includes('Vous pouvez demander leur suppression à tout moment')) {
      throw new Error('La mention française de confidentialité est absente du formulaire.');
    }
    await page.type('#email', 'direction.hotellerie@academie-prestige.fr');
    await page.type('#name', 'Professeur Édouard de Saint-Germain');
    await page.type('#schoolName', 'École Supérieure des Arts de la Table');
    await page.select('#role', 'instructeur');
    await page.type('#notes', 'Nous souhaitons équiper 6 Apple Vision Pro pour la rentrée.');

    const submitBtn = await page.$('button[data-testid="submit-waitlist"]');
    if (!submitBtn) throw new Error("Bouton submit introuvable");
    await submitBtn.click();

    // Attendre l'écran de confirmation
    await page.waitForFunction(
      () => document.body.innerText.includes('Vous êtes sur la liste prioritaire'),
      { timeout: 5000 }
    );
    console.log('✅ Soumission confirmée avec affichage du message de confirmation.');

    const trackingStorageKeys = await page.evaluate(() =>
      Object.keys(localStorage).filter((key) => /analytics|leads|session/i.test(key))
    );
    if (trackingStorageKeys.length > 0) {
      throw new Error(`Clés locales de suivi inattendues : ${trackingStorageKeys.join(', ')}`);
    }
    console.log('✅ Aucune clé localStorage analytique ou de candidatures après soumission.');

    // -------------------------------------------------------------
    // ÉTAPE 6 : Vérification du funnel en mémoire et du panneau /stats
    // -------------------------------------------------------------
    console.log('\n--- 6. TEST VÉRIFICATION DU PANNEAU /stats ---');
    const recordedEventNames = await page.evaluate(() => window.__virtuohostAnalyticsEventNames);
    console.log('Événements capturés dans le funnel:', [...new Set(recordedEventNames)]);

    const requiredEvents = ['page_view', 'scroll_milestone', 'click_get_now', 'select_plan', 'submit_waitlist'];
    for (const req of requiredEvents) {
      if (!recordedEventNames.includes(req)) {
        throw new Error(`Événement requis non trouvé : ${req}`);
      }
    }

    await page.evaluate(() => {
      window.history.pushState({}, '', '/stats');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    await page.waitForFunction(
      () => document.body.innerText.includes('direction.hotellerie@academie-prestige.fr'),
      { timeout: 5000 }
    );
    console.log('✅ Funnel complet et candidature visibles dans /stats sans stockage local.');

    // -------------------------------------------------------------
    // ÉTAPE 7 : Test navigation directe vers /coming-soon (sans ?plan=)
    // -------------------------------------------------------------
    console.log('\n--- 7. TEST NAVIGATION DIRECTE /coming-soon SANS PARAMÈTRE ---');
    await page.goto(`${BASE_URL}/coming-soon`, { waitUntil: 'networkidle0' });
    const directPlanTitle = await page.$eval('h3', (el) => el.innerText);
    console.log(`Plan par défaut détecté: "${directPlanTitle}"`);
    if (!/(school|hospitality|école|entreprise)/i.test(directPlanTitle)) {
      throw new Error(`Plan par défaut inattendu: ${directPlanTitle}`);
    }
    console.log('✅ Route /coming-soon sans paramètre gérée proprement (repli sans crash).');

    // -------------------------------------------------------------
    // ÉTAPE 8 : Test Mobile Responsive (375px) — Vérification overflow-x
    // -------------------------------------------------------------
    console.log('\n--- 8. TEST RESPONSIVE MOBILE (375px) ---');
    await page.setViewport({ width: 375, height: 667, isMobile: true });
    
    // Tester HomePage sur mobile
    await page.goto(BASE_URL, { waitUntil: 'networkidle0' });
    const mobileDescriptionOverflow = await page.$eval(
      '#method > div > div:nth-child(2) > div:nth-child(2)',
      (el) => getComputedStyle(el).overflowY
    );
    if (mobileDescriptionOverflow !== 'auto') {
      throw new Error(`Défilement nécessaire indisponible sur mobile : ${mobileDescriptionOverflow}`);
    }
    const mobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Débordement horizontal (HomePage mobile 375px): ${mobileOverflow}`);
    if (mobileOverflow) {
      throw new Error("Débordement horizontal détecté sur HomePage (375px) !");
    }

    // Tester ComingSoonPage sur mobile
    await page.goto(`${BASE_URL}/coming-soon`, { waitUntil: 'networkidle0' });
    const csMobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Débordement horizontal (ComingSoonPage mobile 375px): ${csMobileOverflow}`);
    if (csMobileOverflow) {
      throw new Error("Débordement horizontal détecté sur ComingSoonPage (375px) !");
    }

    // Tester PlansPage sur mobile
    await page.goto(`${BASE_URL}/plans`, { waitUntil: 'networkidle0' });
    const plansMobileOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    console.log(`Débordement horizontal (PlansPage mobile 375px): ${plansMobileOverflow}`);
    if (plansMobileOverflow) {
      throw new Error("Débordement horizontal détecté sur PlansPage (375px) !");
    }
    console.log('✅ Rendu mobile 375px validé : zéro débordement horizontal (overflow-x).');

    // -------------------------------------------------------------
    // ÉTAPE 9 : Vérification de la politique de confidentialité bilingue
    // -------------------------------------------------------------
    console.log('\n--- 9. TEST POLITIQUE DE CONFIDENTIALITÉ FR / EN ---');
    await page.evaluate(() => localStorage.setItem('virtuohost_lang', 'fr'));
    await page.reload({ waitUntil: 'networkidle0' });
    await page.click('footer a[href="/privacy"]');
    await page.waitForFunction(() => window.location.pathname === '/privacy', { timeout: 5000 });
    const frenchPrivacyText = await page.evaluate(() => document.body.innerText);
    if (
      !frenchPrivacyText.includes('Responsable du traitement') ||
      !frenchPrivacyText.includes('Mesure d’audience sans cookies') ||
      !frenchPrivacyText.includes('12 mois') ||
      !frenchPrivacyText.includes('charlesbouquet1011@gmail.com')
    ) {
      throw new Error('La politique de confidentialité française est incomplète.');
    }

    await page.evaluate(() => localStorage.setItem('virtuohost_lang', 'en'));
    await page.reload({ waitUntil: 'networkidle0' });
    const englishPrivacyText = await page.evaluate(() => document.body.innerText);
    if (
      !englishPrivacyText.includes('Data controller') ||
      !englishPrivacyText.includes('Cookie-free audience measurement') ||
      !englishPrivacyText.includes('12 months') ||
      !englishPrivacyText.includes('charlesbouquet1011@gmail.com')
    ) {
      throw new Error('The English privacy policy is incomplete.');
    }

    await page.goto(`${BASE_URL}/coming-soon`, { waitUntil: 'networkidle0' });
    const englishConsentNotice = await page.$eval('form > p', (element) => element.innerText);
    if (!englishConsentNotice.includes('By signing up, you agree to the processing of your data')) {
      throw new Error('The English waitlist privacy notice is missing.');
    }

    const persistedKeys = await page.evaluate(() => Object.keys(localStorage));
    if (persistedKeys.length !== 1 || persistedKeys[0] !== 'virtuohost_lang') {
      throw new Error(`Unexpected localStorage keys remain: ${persistedKeys.join(', ')}`);
    }
    console.log('✅ Politique accessible et traduite ; seule la préférence de langue persiste.');

    // -------------------------------------------------------------
    // VÉRIFICATION DES ERREURS JAVASCRIPT RUNTIME
    // -------------------------------------------------------------
    console.log('\n--- VÉRIFICATION RUNTIME & CONSOLE ---');
    if (pageErrors.length > 0) {
      throw new Error(`Erreurs runtime JavaScript non interceptées:\n${pageErrors.join('\n')}`);
    }
    if (consoleErrors.length > 0) {
      console.warn(`Erreurs console:\n${consoleErrors.join('\n')}`);
    } else {
      console.log('✅ ZÉRO erreur JavaScript runtime / ZÉRO écran blanc.');
    }

    console.log('\n🎉 TOUS LES TESTS SONT PASSÉS AVEC SUCCÈS (100%) !');

  } finally {
    if (browser) await browser.close();
    await viteServer.close();
    // Clean up temporary profile dir
    try {
      if (fs.existsSync(PROFILE_DIR)) {
        fs.rmSync(PROFILE_DIR, { recursive: true, force: true });
      }
    } catch {}
  }
}

runE2ETest().catch((err) => {
  console.error('\n❌ Échec du test E2E :', err);
  process.exit(1);
});
