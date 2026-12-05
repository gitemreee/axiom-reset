/**
 * Marka görselleri (Higgsfield, soyut — docs/HIGGSFIELD-PROMPTLARI.md).
 * Görsel, kapsayıcının arkasına ::before katmanı olarak konur; ::after metin için koyulaştırır.
 * Sembolik görsellerdir; içerik taşımaz, bu yüzden ekran okuyucudan gizlidir (CSS arka planı).
 */
import splash from '../assets/hf/splash.webp';
import paywall from '../assets/hf/paywall-hero.webp';
import onb1 from '../assets/hf/onb-1-daginik.webp';
import onb2 from '../assets/hf/onb-2-netlesme.webp';
import onb3 from '../assets/hf/onb-3-yapi.webp';
import onb4 from '../assets/hf/onb-4-varis.webp';

export const ART = { splash, paywall, onb1, onb2, onb3, onb4 };

export function withArt(node, url, pos = 'center') {
  node.classList.add('ax-art');
  node.style.setProperty('--art', `url("${url}")`);
  node.style.setProperty('--art-pos', pos);
  return node;
}
