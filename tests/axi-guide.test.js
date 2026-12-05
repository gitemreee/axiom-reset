import { describe, it, expect } from 'vitest';
import { axiIntent, axiReply, QUICK } from '../src/logic/axiGuide.js';

describe('AXI rehber modu — niyet', () => {
  it('boş metin → null', () => {
    expect(axiIntent('   ')).toBe(null);
  });
  it('kriz ifadesi her şeyden önce gelir', () => {
    expect(axiIntent('planımı güncelle, artık yaşamak istemiyorum')).toBe('crisis');
  });
  it('Türkçe büyük harfle de eşleşir', () => {
    expect(axiIntent('SÜREKLİ ERTELİYORUM')).toBe('erteleme');
    expect(axiIntent('Instagram yüzünden uyuyamıyorum gece geç')).toBe('uyku');
  });
  it('hızlı konular metinle de bulunur', () => {
    expect(axiIntent('bu hafta nasıl gidiyor')).toBe('week');
    expect(axiIntent('motivasyonum yok')).toBe('motiv');
  });
  it('tanınmayan metin → unknown', () => {
    expect(axiIntent('kedimin adı pamuk')).toBe('unknown');
  });
});

describe('AXI rehber modu — yanıt', () => {
  const ctx = {
    day: 12, core: { full: '10 dk yürüyüş', mini: 'ayakkabını giy' },
    insight: { lines: ['Ritmin dengede.'], focus: 30, energy: 20, evening: 10, momentum: { score: 55, label: 'Yavaşladı', trend: 'down' } },
    motivations: ['Kızıma örnek olmak istiyorum']
  };
  it('kriz yanıtı 182 ve 112 içerir', () => {
    const r = axiReply('crisis', ctx);
    expect(r.crisis).toBe(true);
    expect(r.text).toMatch(/182/);
    expect(r.text).toMatch(/112/);
  });
  it('plan yanıtı 2 dakikalık sürümü içerir', () => {
    const r = axiReply('plan', ctx);
    expect(r.lines.join(' ')).toMatch(/ayakkabını giy/);
    expect(r.link.path).toBe('/bugun');
  });
  it('motivasyon kullanıcının kendi cümlesini geri okur', () => {
    expect(axiReply('motiv', ctx).lines[0]).toMatch(/Kızıma örnek/);
  });
  it('güncelleme önerisi zayıf alanlara göre ayarlanır ve dürüst kalır', () => {
    const r = axiReply('update', ctx);
    expect(r.text).toMatch(/yeniden yazmıyorum/);
    expect(r.lines.length).toBe(3);
  });
  it('sadeleştirme kullanıcının kendi hedefini geri okur', () => {
    const r = axiReply('simplify', { ...ctx, goal: 'Sabahları kendime zaman ayırmak' });
    expect(r.lines[0]).toMatch(/Sabahları/);
    expect(axiIntent('hedefimi sadeleştir')).toBe('simplify');
  });
  it('beş hızlı konu tanımlı', () => {
    expect(QUICK.map((q) => q.key)).toEqual(['plan', 'week', 'motiv', 'update', 'simplify']);
  });
});
