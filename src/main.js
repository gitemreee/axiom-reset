/** AXIOM × RESET — giriş noktası. */
import './styles/fonts.css';
import './styles/main.css';
import './styles/v2.css';
import { boot, registerRoute } from './app/app.js';
import { store } from './app/store.js';
import { onboardingView } from './views/onboarding.js';
import { landingView } from './views/landing.js';
import { todayView } from './views/today.js';
import { protocolView } from './views/protocol.js';
import { assessView } from './views/assess.js';
import { gameView } from './views/game.js';
import { spaceView } from './views/space.js';
import { breathView } from './views/breath.js';
import { journeyView } from './views/journey.js';
import { moreView, dataView } from './views/more.js';
import { planView } from './views/plan.js';
import { axiCoachView } from './views/axicoach.js';
import { reduceView } from './views/reduce.js';
import { program90View } from './views/program90.js';
import { characterView } from './views/character.js';
import { paywallView } from './views/paywall.js';
import { privacyView, termsView } from './views/legal.js';
import { programView } from './views/program.js';
import { progressView } from './views/progress.js';
import { isNative, initNative } from './app/native.js';

registerRoute('/', store.ui.onboarded ? todayView : landingView);
registerRoute('/tanitim', landingView);
registerRoute('/hosgeldin', onboardingView);
registerRoute('/bugun', todayView);
registerRoute('/protokol', protocolView);
registerRoute('/kesif', assessView);
registerRoute('/oyun', gameView);
registerRoute('/alan', spaceView);
registerRoute('/nefes', breathView);
registerRoute('/yolculuk', journeyView);
registerRoute('/daha', moreView);
registerRoute('/veri', dataView);
registerRoute('/plan', planView);
registerRoute('/axi', axiCoachView);
registerRoute('/azalt', reduceView);
registerRoute('/program90', program90View);
registerRoute('/program21', protocolView);
registerRoute('/karakter', characterView);
registerRoute('/premium', paywallView);
registerRoute('/gizlilik', privacyView);
registerRoute('/kosullar', termsView);
registerRoute('/program', programView);
registerRoute('/ilerleme', progressView);

boot(store.ui.onboarded ? '/bugun' : '/');

// Android: bildirim kanali + kayitli gunluk hatirlatmayi tazele
if (isNative) initNative(store.state.prefs?.reminderTime || '');

// PWA: service worker yalnızca üretim derlemesinde (Android/kurulabilir uygulama temeli)
if (import.meta.env.PROD && 'serviceWorker' in navigator && location.protocol.startsWith('http')) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' })
      .catch(() => { /* SW olmadan da uygulama tam çalışır */ });
  });
}
