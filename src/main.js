/** AXIOM × RESET — giriş noktası. */
import './styles/fonts.css';
import './styles/main.css';
import { boot, registerRoute } from './app/app.js';
import { store } from './app/store.js';
import { onboardingView } from './views/onboarding.js';
import { todayView } from './views/today.js';
import { protocolView } from './views/protocol.js';
import { assessView } from './views/assess.js';
import { gameView } from './views/game.js';
import { spaceView } from './views/space.js';
import { breathView } from './views/breath.js';
import { journeyView } from './views/journey.js';
import { moreView, dataView } from './views/more.js';

registerRoute('/', store.ui.onboarded ? todayView : onboardingView);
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

boot(store.ui.onboarded ? '/bugun' : '/');
