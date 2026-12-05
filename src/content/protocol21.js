/**
 * "Kendini 21 Günde Değiştir" — başlangıç protokolü içeriği.
 * docs/PROGRAM-21-GUN.md ile birebir; 21 gün bir çalışma çerçevesidir,
 * "21 günde alışkanlık" iddiası değildir. Sorular; Adler, Maltz, Oettingen (WOOP)
 * ve Gollwitzer çizgisinden UYARLAMADIR.
 */

export const PHASES21 = [
  { key: 'uyumsuzluk', name: 'Uyumsuzluk', sub: 'Kendini keşfet', days: [1, 7], tone: 'Yargısız röntgen. Şikâyeti davranışın diline çevir.' },
  { key: 'belirsizlik', name: 'Belirsizlik', sub: 'Deney', days: [8, 14], tone: 'Merak. Vizyon MVP ve kimlik cümlesi taslağı.' },
  { key: 'kesif', name: 'Keşif', sub: 'Yön', days: [15, 21], tone: 'Netlik. İçgörü hiyerarşik bir oyuna dönüşür.' }
];

/** Gün içi otopilot kesme soruları (döngüsel öneri; saatler öneridir). */
export const INTERRUPTS21 = [
  'Şu an yaptığım şeyle neyden kaçınıyorum?',
  'Son iki saatimi filme alan biri, hayatımdan ne istediğimi söylerdi?',
  'İstemediğim hayata mı, istediğim hayata mı doğru gidiyorum?',
  'Önemli olmadığına kendimi inandırdığım en önemli şey ne?',
  'Bugün neyi kimlik korumasından, neyi gerçek istekten yaptım?',
  'Bugün kendimi en canlı ne zaman hissettim? En sönük ne zaman?'
];

/**
 * Her günün yapısı:
 * q      — sabah sorusu
 * hint   — kısa bağlam
 * action — çekirdek eylem teması (2 dakikalık sürümü her zaman geçerli)
 * writes — bu günün cevabının beslediği alan (fields anahtarı) | null
 */
export const DAYS21 = [
  // Hafta 1 · Uyumsuzluk (Kendini keşfet)
  { d: 1, q: 'Katlanmayı öğrendiğin o sürekli, hafif tatminsizlik ne?', hint: 'Derin acı değil — tolere ettiğin şey. Ondan nefret etmiyorsan, ona katlanırsın.', action: 'Tek bir yükü yaz; bugün onu 2 dakika azalt.', writes: 'dissatisfaction' },
  { d: 2, q: 'Son bir yılda en sık dile getirdiğin üç şikâyet ne?', hint: 'Değiştirmediğin ama tekrar ettiğin cümleler.', action: 'Şikâyetlerden birini seç, tek cümleyle sahiplen.', writes: 'dissatisfaction' },
  { d: 3, q: 'Davranışlarını (sözlerini değil) izleyen biri, aslında ne istediğini söylerdi?', hint: 'Her davranış bir hedefe hizmet eder — adı konmamış olsa da.', action: 'Bugün bir davranışını dışarıdan izle, bir not al.', writes: 'hiddenGoal' },
  { d: 4, q: 'Hiçbir şey değişmezse 5 yıl sonraki sıradan bir salı gününü anlat.', hint: 'Uyandığın yer, bedenin, ilk düşüncen, 9–18 arası, gece 10’daki his.', action: 'Anti-vizyon taslağının ilk paragrafını yaz.', writes: 'anti' },
  { d: 5, q: 'Aynı salıyı 10 yıl sonrası için anlat. Hangi kapılar kapandı?', hint: 'Kim vazgeçti? Sen yokken senin hakkında ne konuşuluyor?', action: 'Anti-vizyon taslağını derinleştir.', writes: 'anti' },
  { d: 6, q: 'Mevcut davranışın bir koruma biçimiyse, tam olarak neyi koruyor?', hint: 'Ve bu koruma sana neye mal oluyor?', action: 'Korunan ihtiyacı tek cümleyle adlandır.', writes: 'hiddenGoal' },
  { d: 7, q: 'Hafta sentezi: Reddettiğin hayatı tek cümleye sıkıştır.', hint: 'Okuduğunda bir şey hissettirmeli. Bu senin anti-vizyon cümlen.', action: 'Anti-vizyon cümleni yaz — hayat oyununa işlenir.', writes: 'anti' },
  // Hafta 2 · Belirsizlik (Deney)
  { d: 8, q: 'Pratikliği unut: 3 yıl sonra istediğin hayatın sıradan salısı nasıl?', hint: 'Gerçekçi olanı değil, istediğini anlat. Aynı detay seviyesinde.', action: 'Vizyon taslağının ilk paragrafını yaz.', writes: 'vision' },
  { d: 9, q: 'O hayat zorlama değil doğal hissettirsin diye kendinle ilgili neye inanman gerekirdi?', hint: 'Kimlik cümlesi taslağı: "… biri olmayı deniyorum."', action: 'Kimlik cümleni TASLAK olarak yaz — istediğinde değiştirirsin.', writes: 'vision' },
  { d: 10, q: 'O kişi olsaydın bu hafta yapacağın tek küçük şey ne?', hint: 'Büyük adım değil; bu hafta gerçekten yapılabilir olan.', action: 'O şeyin 2 dakikalık sürümünü bugün yap.', writes: 'daily' },
  { d: 11, q: 'Hangi "Ben böyle biriyim" cümlesini bırakman gerekiyor?', hint: 'Bırakmak sosyal olarak neye mal olur? Bu bedeli bilmek seni özgürleştirir.', action: 'Eski cümleyi yaz; yanına yeni taslağını koy.', writes: 'hiddenGoal' },
  { d: 12, q: 'Vazgeçilmezlerin ne? Vizyonun uğruna bile feda etmeyeceğin şeyler.', hint: 'Sınırlar yaratıcılığı doğurur. Oyunun kuralları bunlar.', action: 'Oyun kurallarının ilk üç maddesini yaz.', writes: 'rules' },
  { d: 13, q: 'Deney günü: Bu hafta denediğin küçük eylemlerden hangisi sana iyi geldi?', hint: 'Veri topla, yargılama. Rotadan çıkmak hata değil, döngünün verisi.', action: 'En iyi gelen deneyi yarın tekrarla.', writes: null },
  { d: 14, q: 'Hafta sentezi: İnşa ettiğin şeyi tek cümleye sıkıştır — evrileceğini bilerek.', hint: 'Bu senin vizyon MVP’n. Mükemmel değil; başlangıç.', action: 'Vizyon + kimlik cümleni kaydet. Sen onaylamadan hiçbir yere yazılmaz.', writes: 'vision' },
  // Hafta 3 · Keşif (Yön)
  { d: 15, q: 'Asıl engel ne? Koşullar değil, insanlar değil — işi yöneten içsel kalıp.', hint: 'Adını koy. Adı olan şeyle çalışılabilir.', action: 'Engele bir ad ver — oyunda görünür olacak.', writes: 'hiddenGoal' },
  { d: 16, q: '1 yıllık mercek: Bir yıl sonra eski kalıbın kırıldığını neyle anlarsın?', hint: 'Tek somut şey. Hedef bir projeksiyondur; bakış açısı sağlar.', action: '1 yıllık odağını yaz.', writes: 'year' },
  { d: 17, q: '1 aylık mercek: 1 yıllık merceğin mümkün kalması için bu ay ne doğru olmalı?', hint: 'Ne öğrenmen, ne inşa etmen gerek?', action: '1 aylık projeni tanımla.', writes: 'month' },
  { d: 18, q: 'Günlük mercek: Olmakta olduğun kişinin doğal olarak yapacağı 1–3 eylem ne?', hint: 'Bunlar günlük kaldıraçların; günlük kartına bağlanacak.', action: 'Günlük kaldıraçlarını seç (en fazla 3).', writes: 'daily' },
  { d: 19, q: 'Eşleme: Bu eylem ne zaman, nerede? En olası engel ne?', hint: 'Engel çıkarsa B planın ne? "X olursa Y yapacağım."', action: 'Eğer-o zaman cümleni yaz.', writes: 'pairing' },
  { d: 20, q: 'Kurallarını tamamla: Neye hayır diyeceksin? Oyunu ne bozar?', hint: 'Kurallar seni kısıtlamaz; dikkatini korur.', action: 'Oyun kurallarını bitir.', writes: 'rules' },
  { d: 21, q: 'Protokol sentezi: Altı bileşeni tek haritada gör.', hint: 'Anti-vizyon · Vizyon + kimlik · 1 yıl · 1 ay · Günlük kaldıraçlar · Kurallar.', action: 'Hayat oyunu haritan kuruldu. Kodla fazı yarın başlıyor.', writes: null }
];

export function day21(n) {
  return DAYS21.find(x => x.d === n) || null;
}

export function phase21(n) {
  return PHASES21.find(p => n >= p.days[0] && n <= p.days[1]) || null;
}
