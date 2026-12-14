/**
 * Başlangıç kütüphanesinin tarifleri (markdown, yemek adına göre).
 * Özgün metinlerdir; klasik ev usulü yapılışları anlatır. Adımlarda sabit miktar yazılmaz:
 * miktarlar malzeme listesinden gelir ve uygulamada kişi sayısına göre hesaplanır.
 */

function recipe(steps: string[], tip?: string): string {
  const body = steps.map((s, i) => `${i + 1}. ${s}`).join('\n')
  return tip ? `${body}\n\n### Püf noktası\n${tip}` : body
}

export const SEED_RECIPES: Record<string, string> = {
  // --- Çorbalar -------------------------------------------------------------
  'Mercimek çorbası': recipe(
    [
      'Mercimeği bol suda, su berraklaşana kadar yıkayıp süzün.',
      'Soğanı, havucu ve patatesi küçük doğrayın.',
      'Tencerede tereyağını eritin, soğanı 3-4 dakika pembeleştirin; unu ekleyip kokusu çıkana kadar 1 dakika kavurun.',
      'Havuç ve patatesi ekleyip 2 dakika çevirin, ardından mercimeği ekleyin.',
      'Malzemenin üzerini üç parmak geçecek kadar sıcak su (ya da et suyu) ekleyin. Kaynayınca kısık ateşte mercimekler dağılana kadar yaklaşık 25 dakika pişirin.',
      'Tuzunu ekleyin ve el blenderıyla pürüzsüz olana kadar çekin. Çok koyuysa biraz sıcak su ekleyip bir taşım daha kaynatın.',
      'İsteğe göre üzerine pul biberli tereyağı gezdirip limonla servis edin.',
    ],
    'Tuzu en sonda ekleyin; erken atılan tuz mercimeğin geç dağılmasına yol açar.',
  ),
  'Ezogelin çorbası': recipe(
    [
      'Mercimek, bulgur ve pirinci birlikte yıkayıp süzün.',
      'Tereyağında ince doğranmış soğanı pembeleşene kadar kavurun.',
      'Domates ve biber salçasını ekleyip kokusu çıkana kadar 1-2 dakika kavurun.',
      'Mercimek, bulgur ve pirinci ekleyip çevirin; üzerine sıcak su ekleyin.',
      'Kaynayınca altını kısın, ara ara karıştırarak bulgur ve pirinç iyice yumuşayana kadar 30 dakika pişirin.',
      'Tuzunu ve kuru naneyi ekleyin; çorba koyulaştıysa biraz sıcak su ilave edip 5 dakika daha kaynatın.',
      'Limon ve pul biberle servis edin.',
    ],
    'Ezogelin blenderdan geçirilmez; tanelerin hissedilmesi lezzetinin parçasıdır.',
  ),
  'Tarhana çorbası': recipe(
    [
      'Tarhanayı bir kapta az soğuk suyla açıp topak kalmayacak şekilde 10 dakika bekletin.',
      'Tencerede tereyağını eritip salçayı 1 dakika kavurun.',
      'Üzerine sıcak su ekleyip kaynamaya bırakın.',
      'Açılmış tarhanayı sürekli karıştırarak yavaşça ekleyin.',
      'Kısık ateşte, dibi tutmaması için sık sık karıştırarak 10-15 dakika pişirin.',
      'Tuzunu ayarlayıp isteğe göre naneli tereyağı ile servis edin.',
    ],
    'Tarhanayı kaynayan suya karıştırmadan atarsanız topaklanır; mutlaka önceden açın.',
  ),
  'Yayla çorbası': recipe(
    [
      'Pirinci yıkayıp üzerini geçecek kadar suyla yumuşayana kadar haşlayın.',
      'Ayrı bir kapta yoğurt, yumurta ve unu pürüzsüz olana kadar çırpın.',
      'Pirinçli tencereye biraz daha sıcak su ekleyin ve kaynamaya yakın ateşi kısın.',
      'Tencereden bir kepçe sıcak suyu yavaş yavaş yoğurtlu karışıma ekleyip çırparak ılıştırın; bunu iki kez tekrarlayın.',
      'Ilıştırılmış karışımı sürekli karıştırarak tencereye dökün ve kaynayana kadar aynı yönde karıştırmaya devam edin.',
      'Kaynadıktan sonra 5 dakika kısık ateşte pişirip tuzunu ekleyin.',
      'Tereyağını eritip kuru naneyi ekleyin, çorbanın üzerine gezdirin.',
    ],
    'Ilıştırma adımını atlamayın; yoğurt doğrudan sıcağa girerse keser.',
  ),
  'Domates çorbası': recipe(
    [
      'Domatesleri rendeleyin ya da kabuklarını soyup küçük doğrayın.',
      'Tencerede tereyağını eritin, unu ekleyip kokusu çıkana kadar 2 dakika kavurun.',
      'Domatesleri ekleyip 5 dakika pişirin.',
      'Sıcak su ekleyin, kaynayınca kısık ateşte 15 dakika pişirin; el blenderıyla pürüzsüz hale getirin.',
      'Sütü yavaşça ekleyip karıştırarak bir taşım kaynatın, tuzunu ayarlayın.',
      'Üzerine rendelenmiş kaşar serperek sıcak servis edin.',
    ],
    'Domatesler ekşi gelirse bir tutam şeker ekleyerek dengeleyin.',
  ),
  'Tavuk suyu çorbası': recipe(
    [
      'Tavuk göğsünü bir tencereye alıp üzerini geçecek kadar su ve biraz tuzla haşlamaya koyun; köpüğünü alın.',
      'Kısık ateşte yaklaşık 25 dakika, tavuk iyice pişene kadar haşlayın. Tavuğu çıkarıp suyunu süzün.',
      'Tavuğu soğuyunca ince ince didikleyin.',
      'Tereyağında rendelenmiş havucu 2-3 dakika çevirin, tavuk suyunu ekleyin.',
      'Kaynayınca şehriyeyi ekleyip yumuşayana kadar 8-10 dakika pişirin.',
      'Didiklenmiş tavuğu ekleyin, tuzunu ayarlayıp limonla servis edin.',
    ],
    'Daha kremamsı bir çorba için en sonda bir yumurta sarısı ve limon suyunu çırpıp ılıştırarak ekleyebilirsiniz.',
  ),
  'Sebze çorbası': recipe(
    [
      'Patates, havuç, kabak ve soğanı küçük küpler halinde doğrayın.',
      'Tereyağında soğanı 2-3 dakika kavurun; havuç ve patatesi ekleyip 3 dakika çevirin.',
      'Sıcak su ekleyip kaynatın, kısık ateşte 15 dakika pişirin.',
      'Kabak ve bezelyeyi ekleyip sebzeler yumuşayana kadar 10 dakika daha pişirin.',
      'Tuzunu ayarlayın. Dilerseniz yarısını blenderdan geçirip kalanla karıştırarak kıvam verin.',
    ],
    'Sert sebzeleri önce, yumuşakları sonra eklerseniz hepsi aynı anda kıvamına gelir.',
  ),
  'İşkembe çorbası': recipe(
    [
      'İşkembeyi soğuk suda iyice yıkayın; bir tencerede üzerini geçecek kadar suyla kaynatıp ilk suyunu dökün.',
      'Temiz suyla tekrar tencereye alın ve düdüklüde 45 dakika ya da normal tencerede 2 saat, yumuşayana kadar haşlayın.',
      'Haşlanan işkembeyi küçük parçalara kesin; haşlama suyunu süzüp ayırın.',
      'Tereyağında unu 2 dakika kavurun, haşlama suyunu yavaş yavaş ekleyip topaksız karıştırın.',
      'İşkembeleri ekleyip 10 dakika kaynatın.',
      'Yumurta ve limon suyunu çırpın, bir kepçe sıcak çorbayla ılıştırıp tencereye ekleyin; kaynatmadan ateşten alın.',
      'Sarımsağı ezip sirkeyle karıştırın; servis ederken isteyen kendi ekler.',
    ],
    'İşkembeyi haşlarken suya birkaç defne yaprağı atmak kokusunu yumuşatır.',
  ),
  'Mantar çorbası': recipe(
    [
      'Mantarları silip ince dilimleyin, soğanı küçük doğrayın.',
      'Tereyağında soğanı pembeleştirin, mantarları ekleyip suyunu salıp çekene kadar kavurun.',
      'Unu ekleyip 1-2 dakika kavurun.',
      'Sıcak suyu yavaş yavaş ekleyerek karıştırın, kaynayınca 10 dakika pişirin.',
      'Sütü ekleyin, bir taşım kaynatın; ocaktan almadan önce kremayı ekleyip karıştırın.',
      'Tuz ve karabiberle tatlandırın. Dilerseniz bir kısmını blenderdan geçirin.',
    ],
    'Mantarları kalabalık yapmadan, yüksek ateşte kavurursanız haşlanmaz, aroması artar.',
  ),
  'Düğün çorbası': recipe(
    [
      'Kemikli eti üzerini geçecek kadar suyla haşlamaya koyun; köpüğünü alarak 1,5 saat, et kemikten ayrılana kadar pişirin.',
      'Eti çıkarın, kemiklerinden ayırıp didikleyin; et suyunu süzün.',
      'Et suyunu tekrar kaynatın.',
      'Yoğurt, yumurta, un ve limon suyunu çırpın. Bir kepçe sıcak et suyuyla iki kez ılıştırın.',
      'Karışımı sürekli karıştırarak et suyuna ekleyin ve kaynayana kadar karıştırmaya devam edin.',
      'Didiklenmiş eti ekleyip 5 dakika pişirin, tuzunu ayarlayın.',
      'Tereyağında pul biberi kızdırıp çorbanın üzerine gezdirin.',
    ],
    'Et haşlanırken suyuna bir soğan ve birkaç tane karabiber eklemek et suyunu zenginleştirir.',
  ),

  // --- Ana yemekler ---------------------------------------------------------
  'Kuru fasulye': recipe(
    [
      'Akşamdan ıslattığınız fasulyelerin suyunu dökün, yeni suyla 10 dakika kaynatıp bu suyu da dökün.',
      'Tencerede yağı ısıtın, ince doğranmış soğanı pembeleşene kadar kavurun.',
      'Domates ve biber salçasını ekleyip 2 dakika kavurun.',
      'Fasulyeleri ekleyip çevirin; üzerini iki parmak geçecek kadar sıcak su ekleyin.',
      'Kaynayınca kısık ateşte, kapağı aralık, fasulyeler yumuşayana kadar 60-75 dakika pişirin (düdüklüde 20-25 dakika).',
      'Tuzunu son 10 dakikada ekleyin; suyu az kalırsa sıcak su ilave edin.',
      'Demlenmesi için 15 dakika dinlendirip pilav ve turşuyla servis edin.',
    ],
    'Fasulyeye soğuk su eklemeyin; kabukları sertleşir ve geç pişer.',
  ),
  'Etli nohut': recipe(
    [
      'Akşamdan ıslatılmış nohutları süzün ve 10 dakika haşlayıp suyunu dökün.',
      'Tencerede tereyağını eritip kuşbaşı etleri yüksek ateşte suyunu salıp çekene kadar mühürleyin.',
      'İnce doğranmış soğanı ekleyip yumuşayana kadar kavurun; salçayı ekleyip 2 dakika çevirin.',
      'Nohutları ekleyin, üzerini iki parmak geçecek kadar sıcak su koyun.',
      'Kaynayınca kısık ateşte, nohutlar ve et yumuşayana kadar 60-75 dakika pişirin (düdüklüde 25 dakika).',
      'Tuz ve karabiberle tatlandırıp 10 dakika dinlendirin.',
    ],
    'Eti kalabalık yapmadan parça parça mühürlerseniz suyunu salıp haşlanmaz, daha lezzetli olur.',
  ),
  'Karnıyarık': recipe(
    [
      'Patlıcanları alacalı soyup tuzlu suda 20 dakika bekletin, sonra kurulayın.',
      'Patlıcanları sıcak yağda her tarafı kızarana kadar kızartıp kağıt havlu üzerine alın.',
      'Ayrı tavada soğanı kavurun, kıymayı ekleyip suyunu çekene kadar pişirin.',
      'İnce doğranmış sarımsak, biber, domatesin bir kısmı ve salçayı ekleyin; tuz ve karabiberle 5 dakika pişirin.',
      'Patlıcanları fırın kabına dizip ortalarını kaşıkla açın; iç harcı doldurun.',
      'Üzerine domates dilimi ve birer biber koyun. Salçayı az sıcak suyla açıp kabın dibine dökün.',
      'Önceden ısıtılmış 180 °C fırında 25-30 dakika pişirin.',
    ],
    'Kızartma yerine patlıcanları yağlayıp 200 °C fırında közlerseniz daha hafif olur.',
  ),
  'Etli taze fasulye': recipe(
    [
      'Fasulyelerin kılçıklarını alıp ikiye ya da üçe bölün, yıkayın.',
      'Tencerede etleri yüksek ateşte suyunu çekene kadar kavurun.',
      'Soğanı ekleyip yumuşatın, salçayı ekleyip 1-2 dakika çevirin.',
      'Rendelenmiş domatesi ve fasulyeleri ekleyip karıştırın.',
      'Yarım su bardağı sıcak su ve tuz ekleyin, kapağı kapalı kısık ateşte et ve fasulye yumuşayana kadar 45-50 dakika pişirin.',
      'Ocaktan alıp 10 dakika dinlendirin.',
    ],
    'Taze fasulye kendi suyunu salar; az su ekleyip kısık ateşte pişirmek rengini ve lezzetini korur.',
  ),
  'Türlü': recipe(
    [
      'Patlıcanları küp doğrayıp tuzlu suda 15 dakika bekletin ve süzün.',
      'Etleri tencerede suyunu çekene kadar kavurun, soğanı ekleyip yumuşatın.',
      'Patates, fasulye, patlıcan, kabak ve biberleri iri küpler halinde doğrayın.',
      'Sebzeleri sertten yumuşağa doğru etin üzerine kat kat dizin; en üste doğranmış domatesi koyun.',
      'Tuz, karabiber ve az sıcak su ekleyin.',
      'Kapağı kapalı kısık ateşte 45 dakika ya da fırın kabında 180 °C fırında 50 dakika pişirin.',
    ],
    'Pişerken karıştırmayın; kat kat dizilen sebzeler dağılmadan kendi suyunda pişer.',
  ),
  'Tavuk sote': recipe(
    [
      'Tavuk göğsünü kuşbaşı doğrayın.',
      'Geniş tavada yağı iyice ısıtıp tavukları yüksek ateşte suyunu salıp çekene kadar soteleyin.',
      'İnce doğranmış soğan ve sarımsağı ekleyip 2-3 dakika çevirin.',
      'Biberleri ekleyip hafif yumuşayana kadar soteleyin.',
      'Salça ve rendelenmiş domatesi ekleyin; tuz, karabiber ve kekik serpin.',
      'Kapağı kapalı orta ateşte 8-10 dakika pişirin.',
    ],
    'Tavuğu bir gece yoğurt ve baharatla marine ederseniz daha yumuşak olur.',
  ),
  'Fırında tavuk patates': recipe(
    [
      'Fırını 200 °C’ye ısıtın.',
      'Zeytinyağı, salça, kekik, tuz ve karabiberi az suyla karıştırıp sos hazırlayın.',
      'Patatesleri iri dilimler halinde, soğanları dörde doğrayın.',
      'Tavuk ve sebzeleri sosla iyice harmanlayıp fırın kabına yayın.',
      'Üzerini folyoyla kapatıp 30 dakika pişirin.',
      'Folyoyu açıp tavukların üzeri kızarana kadar 20-25 dakika daha pişirin.',
    ],
    'Tavukları patateslerin üzerine dizerseniz süzülen yağ patateslere lezzet verir.',
  ),
  'Izgara köfte': recipe(
    [
      'Soğanı rendeleyip suyunu sıkın, bayat ekmeği ufalayın.',
      'Kıyma, soğan, ekmek içi, yumurta, kıyılmış maydanoz, kimyon, tuz ve karabiberi geniş bir kapta 5 dakika yoğurun.',
      'Harcı buzdolabında en az 30 dakika dinlendirin.',
      'Islak elle yassı köfteler şekillendirin.',
      'Çok iyi ısınmış ızgara ya da döküm tavada her yüzünü 3-4 dakika pişirin.',
      'Közlenmiş biber, domates ve piyaz ile servis edin.',
    ],
    'Köfteleri pişirirken sık sık çevirmeyin; bir kez çevirmek suyunu içinde tutar.',
  ),
  'İzmir köfte': recipe(
    [
      'Kıyma, rendelenmiş ve suyu sıkılmış soğan, ufalanmış ekmek, tuz, karabiber ve kimyonu yoğurup dinlendirin.',
      'Harçtan parmak köfteler yapıp tavada her tarafı kızarana kadar kızartın.',
      'Patatesleri elma dilim doğrayıp hafifçe kızartın.',
      'Fırın kabına köfte, patates ve biberleri sırayla dizin; araya domates dilimleri koyun.',
      'Salçayı sıcak suyla açın, tuzlayıp yemeğin üzerine dökün.',
      'Önceden ısıtılmış 190 °C fırında 25-30 dakika, sos koyulaşana kadar pişirin.',
    ],
    'Patatesleri kızartmak istemezseniz yağlayıp fırında 15 dakika ön pişirme yapın.',
  ),
  'Hünkâr beğendi': recipe(
    [
      'Etleri tencerede suyunu çekene kadar kavurun; doğranmış soğanı ekleyip yumuşatın.',
      'Rendelenmiş domates, tuz ve karabiberi ekleyin; et yumuşayana kadar sıcak su ilavesiyle kısık ateşte 60-75 dakika pişirin.',
      'Patlıcanları közleyin, kabuklarını soyup bıçakla ince kıyın.',
      'Tereyağında unu 2 dakika kavurun, ılık sütü yavaş yavaş ekleyip çırparak beşamel yapın.',
      'Beşamel koyulaşınca patlıcanları ekleyip 5 dakika pişirin; rendelenmiş kaşarı ve tuzu ekleyip karıştırın.',
      'Servis tabağına beğendiyi yayıp ortasına kebabı koyun.',
    ],
    'Közlenmiş patlıcanı limonlu suda bekletirseniz kararmaz.',
  ),
  'Mantı': recipe(
    [
      'Geniş bir tencerede bol suyu tuzlayıp kaynatın.',
      'Mantıları ekleyip paketteki süre kadar (genelde 12-15 dakika) yumuşayana kadar haşlayın.',
      'Bu sırada yoğurdu ezilmiş sarımsakla karıştırıp oda sıcaklığına getirin.',
      'Tereyağını eritin, salçayı ve pul biberi ekleyip 1 dakika kızdırın.',
      'Mantıları süzüp tabaklara alın; üzerine sarımsaklı yoğurt ve salçalı tereyağı gezdirin.',
      'İsteğe göre kuru nane ve sumakla servis edin.',
    ],
    'Yoğurdu buzdolabından erken çıkarın; soğuk yoğurt mantıyı hemen soğutur.',
  ),
  'Kıymalı ıspanak': recipe(
    [
      'Ispanakları bol suda birkaç kez yıkayıp iri doğrayın.',
      'Tencerede soğanı kavurun, kıymayı ekleyip suyunu çekene kadar pişirin.',
      'Salçayı ekleyip 1-2 dakika çevirin; yıkanmış pirinci ekleyin.',
      'Ispanakları ekleyip söndükçe karıştırın.',
      'Az sıcak su, tuz ve karabiber ekleyip kapağı kapalı kısık ateşte 15-20 dakika pişirin.',
      'Sarımsaklı yoğurtla servis edin.',
    ],
    'Ispanak kendi suyunu salar; suyu az koyun ki yemek sulu olmasın.',
  ),
  'Kıymalı pırasa': recipe(
    [
      'Pırasaları ikiye yarıp aralarındaki toprağı iyice yıkayın ve halka halka doğrayın.',
      'Tencerede kıymayı kavurun; salçayı ekleyip 1 dakika çevirin.',
      'Halka doğranmış havucu ve pırasaları ekleyip 5 dakika söndürün.',
      'Yıkanmış pirinci, tuzu ve az sıcak suyu ekleyin.',
      'Kapağı kapalı kısık ateşte pırasalar yumuşayana kadar 25-30 dakika pişirin.',
      'Limon ve yoğurtla servis edin.',
    ],
  ),
  'Kabak musakka': recipe(
    [
      'Kabakları alacalı soyup iri küpler halinde doğrayın.',
      'Tencerede soğanı kavurun, kıymayı ekleyip suyunu çekene kadar pişirin.',
      'Biber ve salçayı ekleyip 2 dakika kavurun.',
      'Kabak ve doğranmış domatesi ekleyin; tuz ve karabiberle tatlandırın.',
      'Az sıcak su ekleyip kapağı kapalı kısık ateşte kabaklar yumuşayana kadar 20 dakika pişirin.',
    ],
    'Kabak çok su salar; başta hiç su eklemeden 5 dakika pişirip sonra gerekirse ekleyin.',
  ),
  'Patlıcan musakka': recipe(
    [
      'Patlıcanları alacalı soyup halka ya da küp doğrayın, tuzlu suda 20 dakika bekletin.',
      'Patlıcanları kurulayıp kızartın ya da yağlayıp fırında közleyin.',
      'Soğan ve kıymayı kavurun; biber, salça ve domatesin bir kısmını ekleyip 5 dakika pişirin.',
      'Fırın kabına bir kat patlıcan, bir kat kıyma olacak şekilde dizin; en üste domates dilimleri koyun.',
      'Az sıcak su gezdirip 180 °C fırında 30 dakika pişirin.',
    ],
  ),
  'Fırında balık': recipe(
    [
      'Fırını 200 °C’ye ısıtın.',
      'Patatesleri ince dilimleyip fırın kabına yayın; tuz ve zeytinyağıyla harmanlayıp 15 dakika ön pişirme yapın.',
      'Balıkları temizleyip kurulayın, iç ve dışını tuz, karabiber ve limonla tatlandırın.',
      'Patateslerin üzerine soğan ve domates dilimlerini, en üste balıkları yerleştirin.',
      'Üzerine zeytinyağı gezdirip balık beyazlaşıp kolayca ayrılana kadar 20-25 dakika pişirin.',
    ],
    'Balığın içine limon dilimi ve birkaç dal maydanoz koymak kurumasını önler.',
  ),
  'Hamsi tava': recipe(
    [
      'Hamsilerin başlarını ve kılçıklarını alıp yıkayın, süzgeçte suyunu iyice süzdürün.',
      'Hamsileri tuzlayıp mısır ununa bulayın; fazla ununu silkeleyin.',
      'Geniş bir tavaya hamsileri yelpaze gibi dizin.',
      'Kızgın yağda bir yüzü kızarınca tavaya bir tabak kapatıp ters çevirin, diğer yüzünü de kızartın.',
      'Kağıt havluya alıp limon ve roka ile hemen servis edin.',
    ],
    'Yağın iyice kızgın olması hamsinin yağ çekmeden çıtır olmasını sağlar.',
  ),
  'Etli bezelye': recipe(
    [
      'Etleri tencerede suyunu çekene kadar kavurun, soğanı ekleyip yumuşatın.',
      'Salçayı ekleyip 1-2 dakika çevirin.',
      'Küp doğranmış havuç ve patatesi ekleyip 3 dakika kavurun.',
      'Sıcak su ekleyip et yumuşayana kadar 30-40 dakika pişirin.',
      'Bezelyeleri ve tuzu ekleyip bezelyeler yumuşayana kadar 10-15 dakika daha pişirin.',
    ],
  ),
  'Orman kebabı': recipe(
    [
      'Etleri tencerede kendi suyunu salıp çekene kadar kavurun.',
      'Arpacık ya da iri doğranmış soğanları ekleyip 5 dakika çevirin; salçayı ekleyip kavurun.',
      'Sıcak su ekleyip kapağı kapalı kısık ateşte et yarı yumuşayana kadar 40 dakika pişirin.',
      'Küp doğranmış havuç ve patatesi ekleyin, 20 dakika pişirin.',
      'Bezelyeleri, tuzu ve karabiberi ekleyip sebzeler yumuşayana kadar 10-15 dakika daha pişirin.',
    ],
  ),
  'Tas kebabı': recipe(
    [
      'Etleri tencerede tereyağında suyunu salıp çekene kadar kavurun.',
      'Doğranmış soğanı ekleyip pembeleşene kadar kavurun.',
      'Salçayı ekleyip 2 dakika çevirin, rendelenmiş domatesi ekleyin.',
      'Etin üzerini geçecek kadar sıcak su ekleyin; kapağı kapalı kısık ateşte et lokum gibi olana kadar 75-90 dakika pişirin.',
      'Tuz ve karabiberle tatlandırıp suyu biraz çekilene kadar pişirin.',
      'Pilav ya da patates püresiyle servis edin.',
    ],
    'Pişerken eksilen suyu daima sıcak su ile tamamlayın; soğuk su eti sertleştirir.',
  ),
  'Ekşili köfte': recipe(
    [
      'Kıyma, yıkanmış pirinç, tuz ve karabiberi yoğurup fındık büyüklüğünde köfteler yapın; una bulayın.',
      'Tencerede küp doğranmış havuç ve patatesleri sıcak suyla 10 dakika haşlayın.',
      'Köfteleri kaynayan suya tek tek atın ve kısık ateşte 20 dakika pişirin.',
      'Yumurta, limon suyu ve bir kaşık unu çırpın.',
      'Tencereden aldığınız sıcak suyla karışımı iki kez ılıştırıp tencereye ekleyin ve kaynayana kadar karıştırın.',
      'Tuzunu ayarlayıp isteğe göre naneli tereyağıyla servis edin.',
    ],
  ),
  'Patates oturtma': recipe(
    [
      'Patatesleri halka doğrayıp hafifçe kızartın ya da fırında yarı pişirin.',
      'Soğanı ve kıymayı kavurun; biber, salça, tuz ve karabiberi ekleyip 5 dakika pişirin.',
      'Patatesleri fırın kabına dizip üzerine kıymalı harcı yayın.',
      'Üzerine domates dilimleri koyun, salçalı sıcak suyu kabın dibine dökün.',
      'Önceden ısıtılmış 190 °C fırında 25 dakika pişirin.',
    ],
  ),
  'Kapuska': recipe(
    [
      'Lahanayı ince şeritler halinde doğrayın.',
      'Tencerede soğanı kavurun, kıymayı ekleyip suyunu çekene kadar pişirin.',
      'Salça ve pul biberi ekleyip 1-2 dakika kavurun.',
      'Lahanaları ekleyip söndükçe karıştırın.',
      'Yıkanmış pirinci, tuzu ve az sıcak suyu ekleyin; kapağı kapalı kısık ateşte lahana yumuşayana kadar 30 dakika pişirin.',
    ],
    'Lahanayı haşlamadan eklemek aromasını korur; kendi suyunda pişmeye bırakın.',
  ),
  'Yeşil mercimek yemeği': recipe(
    [
      'Mercimeği yıkayıp 10 dakika haşlayın ve süzün.',
      'Tencerede soğanı kavurun, küp doğranmış havucu ekleyip 3 dakika çevirin.',
      'Salçayı ekleyip kavurun; mercimek ve yıkanmış bulguru ekleyin.',
      'Üzerini iki parmak geçecek kadar sıcak su, tuz ve pul biber ekleyin.',
      'Kısık ateşte mercimekler yumuşayana kadar 25-30 dakika pişirin; 10 dakika demlendirin.',
    ],
  ),
  'Fırında sebze': recipe(
    [
      'Fırını 200 °C’ye ısıtın.',
      'Tüm sebzeleri iri ve benzer büyüklükte doğrayın.',
      'Zeytinyağı, tuz, karabiber ve kekikle bir kapta iyice harmanlayın.',
      'Sebzeleri fırın tepsisine üst üste binmeyecek şekilde yayın.',
      'Ara ara karıştırarak, kenarları kızarana kadar 35-45 dakika pişirin.',
    ],
    'Tepsiyi kalabalık yaparsanız sebzeler kızarmaz, haşlanır; gerekirse iki tepsi kullanın.',
  ),
  'Kabak mücveri': recipe(
    [
      'Kabakları rendeleyip tuzlayın, 10 dakika bekletip suyunu iyice sıkın.',
      'Kabak, ufalanmış peynir, yumurta, kıyılmış dereotu ve taze soğanı karıştırın.',
      'Unu azar azar ekleyerek kaşıkla dökülebilir kıvamda bir harç elde edin.',
      'Kızgın yağa kaşıkla harçtan dökün; iki yüzü de kızarana kadar pişirin.',
      'Kağıt havluya alıp sarımsaklı yoğurtla servis edin.',
    ],
    'Daha hafif bir versiyon için harcı yağlı kağıt serili tepsiye döküp 200 °C fırında 25 dakika pişirin.',
  ),

  // --- Yan yemekler ---------------------------------------------------------
  'Pirinç pilavı': recipe(
    [
      'Pirinci ılık tuzlu suda 20 dakika bekletin, ardından suyu berraklaşana kadar yıkayıp süzün.',
      'Tencerede tereyağını eritip şehriyeyi altın rengi olana kadar kavurun.',
      'Pirinci ekleyip taneler şeffaflaşana kadar 2-3 dakika kavurun.',
      'Pirincin bir buçuk katı kadar sıcak su ve tuzu ekleyin.',
      'Kaynayınca altını en kısığa alın, kapağı kapalı suyunu çekene kadar 15 dakika pişirin.',
      'Ocaktan alıp kapakla tencere arasına kağıt havlu koyarak 10 dakika demlendirin.',
    ],
    'Pişerken kapağı açmayın ve karıştırmayın; tane tane olmasının sırrı budur.',
  ),
  'Bulgur pilavı': recipe(
    [
      'Tencerede tereyağını eritip ince doğranmış soğanı kavurun.',
      'Biberleri ekleyip yumuşatın; salçayı ekleyip 1 dakika çevirin.',
      'Rendelenmiş domatesi ekleyip 2-3 dakika pişirin.',
      'Bulguru ekleyip 2 dakika kavurun.',
      'Bulgurun iki katı kadar sıcak su ve tuz ekleyin; kaynayınca kısık ateşte suyunu çekene kadar 15 dakika pişirin.',
      '10 dakika demlendirip servis edin.',
    ],
  ),
  'Makarna': recipe(
    [
      'Bol suyu kaynatıp tuzlayın.',
      'Makarnayı ekleyin ve paketteki süreden 1 dakika az haşlayın.',
      'Süzmeden önce bir kupa haşlama suyunu ayırın.',
      'Tavada tereyağını eritip salçayı 1 dakika kavurun; makarnayı ve biraz haşlama suyunu ekleyip karıştırın.',
      'Üzerine rendelenmiş kaşar serperek sıcak servis edin.',
    ],
    'Nişastalı haşlama suyu sosu makarnaya bağlar; dökmeden önce mutlaka biraz ayırın.',
  ),
  'Su böreği': recipe(
    [
      'Peyniri ezip kıyılmış maydanozla karıştırın.',
      'Yumurta ve sütü çırpıp ayrı bir kapta tereyağını eritin.',
      'Yufkaları geniş tencerede tuzlu kaynar suda 1 dakika haşlayıp soğuk suya alın ve süzün.',
      'Yağlanmış tepsiye ilk yufkayı kenarlardan sarkacak şekilde serin; araya yağlı süt karışımı sürerek yufkaların yarısını dizin.',
      'Peynirli harcı yayın, kalan yufkaları aynı şekilde dizin ve sarkan kenarları üzerine katlayın.',
      'Üzerine kalan karışımı sürün; 190 °C fırında üzeri kızarana kadar 40-45 dakika pişirin.',
    ],
    'Pişince üzerini temiz bir bezle örtüp 15 dakika dinlendirin; kesimde dağılmaz.',
  ),
  'Patates püresi': recipe(
    [
      'Patatesleri soyup iri doğrayın, soğuk tuzlu suyla haşlamaya koyun.',
      'Çatal kolayca batana kadar 20 dakika haşlayıp süzün.',
      'Sıcakken ezin; tereyağını ekleyin.',
      'Sütü ısıtıp azar azar ekleyerek istediğiniz kıvama getirin.',
      'Tuz ve isteğe göre muskat ile tatlandırın.',
    ],
    'Püreyi blenderda çekmeyin; nişasta açığa çıkar ve sakız gibi olur.',
  ),
  'Sigara böreği': recipe(
    [
      'Peyniri ezip kıyılmış maydanozla karıştırın.',
      'Yufkaları önce ikiye, sonra her yarımı dört üçgene kesin.',
      'Geniş kenarına bir parmak kadar harç koyup kenarları içe katlayarak sıkıca sarın.',
      'Uçlarını suyla ıslatıp yapıştırın.',
      'Kızgın yağda her tarafı altın rengi olana kadar kızartıp kağıt havluya alın.',
    ],
    'Sardığınız börekleri dondurucuda saklayabilir, çözdürmeden kızartabilirsiniz.',
  ),
  'Ispanaklı börek': recipe(
    [
      'Ispanakları yıkayıp ince doğrayın; soğanla birlikte tavada suyunu çekene kadar soteleyin ve soğutun.',
      'Ispanağı ufalanmış peynirle karıştırın.',
      'Yumurta, süt ve yağı çırparak sos hazırlayın.',
      'Yufkaları serip sosla ıslatın, harcı yayıp rulo şeklinde sarın.',
      'Ruloları yağlanmış tepsiye dizin, üzerine kalan sosu sürün.',
      '190 °C fırında üzeri kızarana kadar 35-40 dakika pişirin.',
    ],
  ),
  'Fırın makarna': recipe(
    [
      'Makarnayı tuzlu suda paketteki süreden 2 dakika az haşlayıp süzün.',
      'Tereyağında unu 2 dakika kavurun, ılık sütü ekleyip çırparak beşamel yapın.',
      'Beşamel biraz soğuyunca yumurtaları ve kaşarın yarısını ekleyip karıştırın.',
      'Makarnayı sosla harmanlayıp yağlanmış fırın kabına yayın.',
      'Üzerine kalan kaşarı serpip 190 °C fırında üzeri kızarana kadar 25-30 dakika pişirin.',
    ],
  ),
  'Patates kızartması': recipe(
    [
      'Patatesleri soyup parmak kalınlığında kesin.',
      'Soğuk suda 30 dakika bekletip nişastasını alın ve iyice kurulayın.',
      'Yağı orta ateşte ısıtın, patatesleri 5-6 dakika soluk renkte ön kızartma yapıp çıkarın.',
      'Yağı iyice kızdırın ve patatesleri altın rengi ve çıtır olana kadar ikinci kez kızartın.',
      'Kağıt havluya alıp hemen tuzlayın.',
    ],
    'İki aşamalı kızartma içini yumuşak, dışını çıtır yapar.',
  ),

  // --- Zeytinyağlılar ---------------------------------------------------------
  'Zeytinyağlı taze fasulye': recipe(
    [
      'Fasulyelerin kılçıklarını alıp ikiye ya da üçe bölün.',
      'Tencerede zeytinyağında yarım ay doğranmış soğanları yumuşayana kadar kavurun.',
      'Fasulyeleri ekleyip 5 dakika çevirin.',
      'Doğranmış domates, tuz, şeker ve az sıcak su ekleyin.',
      'Kapağı kapalı kısık ateşte fasulyeler yumuşayana kadar 40-45 dakika pişirin.',
      'Tencerede soğumaya bırakın ve soğuk servis edin.',
    ],
    'Zeytinyağlıları tencerede soğutmak lezzetin oturmasını sağlar.',
  ),
  'Zeytinyağlı enginar': recipe(
    [
      'Enginarları limonlu suda bekleterek kararmalarını önleyin.',
      'Havuç ve patatesi küp küp doğrayın.',
      'Tencerede zeytinyağında havuç ve patatesi 3 dakika çevirin, bezelyeyi ekleyin.',
      'Enginarları tencereye dizip ortalarına sebzeleri paylaştırın.',
      'Limon suyu, tuz, bir tutam şeker ve enginarların yarısına gelecek kadar sıcak su ekleyin.',
      'Kapağı kapalı kısık ateşte enginarlar yumuşayana kadar 30-35 dakika pişirin; soğuyunca dereotuyla servis edin.',
    ],
  ),
  'Yaprak sarma': recipe(
    [
      'Salamura yaprakları sıcak suda 10 dakika bekletip tuzunu alın ve saplarını kesin.',
      'Soğanı ince doğrayıp zeytinyağında kavurun; fıstığı ekleyip rengi dönene kadar çevirin.',
      'Yıkanmış pirinç, kuş üzümü, tuz, karabiber, isteğe göre yenibahar ve bir tutam şekeri ekleyip 5 dakika kavurun; az su ekleyip suyunu çektirin.',
      'Soğuyan iç harca kıyılmış dereotu ve isteğe göre nane ekleyin.',
      'Yaprağın mat yüzüne harçtan koyup yanlarını katlayarak ince ve sıkı sarın.',
      'Sarmaları tencereye sıkıca dizip üzerine bir tabak kapatın; zeytinyağı, limon suyu ve tabağın üzerine çıkacak kadar sıcak su ekleyin.',
      'Kısık ateşte pirinçler yumuşayana kadar 45-50 dakika pişirin; tencerede soğutun.',
    ],
    'Tencerenin dibine birkaç yaprak sermek sarmaların dibinin tutmasını önler.',
  ),
  'Zeytinyağlı biber dolma': recipe(
    [
      'Biberlerin kapaklarını kesip çekirdeklerini çıkarın.',
      'Soğanı zeytinyağında kavurun; yıkanmış pirinç, kuş üzümü, tuz, karabiber ve bir tutam şeker ekleyip 5 dakika çevirin.',
      'Rendelenmiş domatesi ekleyip 2 dakika pişirin ve ocaktan alın; dereotu ve nane ekleyin.',
      'Biberleri harçla dörtte üç oranında doldurup kapaklarını kapatın.',
      'Tencereye dik dizin; zeytinyağı ve biberlerin yarısına gelecek kadar sıcak su ekleyin.',
      'Kısık ateşte pirinç yumuşayana kadar 40-45 dakika pişirin; soğuk servis edin.',
    ],
    'Pirinç pişerken şişer; biberleri ağzına kadar doldurmayın.',
  ),
  'Zeytinyağlı barbunya': recipe(
    [
      'Akşamdan ıslatılmış barbunyaları 15 dakika haşlayıp süzün.',
      'Zeytinyağında soğanı kavurun, küp doğranmış havuç ve patatesi ekleyin.',
      'Doğranmış domatesi ekleyip 3 dakika pişirin.',
      'Barbunyaları, tuzu, bir tutam şekeri ve üzerini geçecek kadar sıcak suyu ekleyin.',
      'Kısık ateşte barbunyalar yumuşayana kadar 45-50 dakika pişirin; tencerede soğutun.',
    ],
  ),
  'Zeytinyağlı pırasa': recipe(
    [
      'Pırasaları iyice yıkayıp verev doğrayın; havuçları halka kesin.',
      'Zeytinyağında havuçları 3 dakika çevirin, pırasaları ekleyip 5 dakika söndürün.',
      'Yıkanmış pirinç, tuz, şeker ve az sıcak su ekleyin.',
      'Kapağı kapalı kısık ateşte 25 dakika pişirin.',
      'Limon suyunu ekleyip tencerede soğutun.',
    ],
  ),
  'İmam bayıldı': recipe(
    [
      'Patlıcanları alacalı soyup tuzlu suda 20 dakika bekletin, kurulayın.',
      'Patlıcanları zeytinyağında her yüzü kızarana kadar çevirin ya da fırında közleyin.',
      'Yarım ay doğranmış soğanları bolca zeytinyağında yumuşayana kadar kavurun; sarımsak ve biberi ekleyin.',
      'Domatesin çoğunu ekleyip tuz ve bir tutam şekerle 5 dakika pişirin; maydanozu ekleyin.',
      'Patlıcanların ortasını yarıp harcı doldurun, üzerine domates dilimi koyun.',
      'Az sıcak su gezdirip kapağı kapalı kısık ateşte 30 dakika ya da 180 °C fırında 35 dakika pişirin; soğuk servis edin.',
    ],
  ),
  'Zeytinyağlı kereviz': recipe(
    [
      'Kerevizleri soyup kalın dilimler halinde kesin ve kararmaması için limonlu suda bekletin.',
      'Havuç ve patatesi küp doğrayın.',
      'Tencereye kerevizleri dizip ortalarına sebzeleri koyun.',
      'Zeytinyağı, portakal ve limon suyu, tuz, bir tutam şeker ve kerevizlerin yarısına gelecek kadar su ekleyin.',
      'Kapağı kapalı kısık ateşte kerevizler yumuşayana kadar 30-35 dakika pişirin; soğuk servis edin.',
    ],
    'Portakal suyu kerevizin keskin aromasını yumuşatır.',
  ),
  'Zeytinyağlı kabak': recipe(
    [
      'Kabakları alacalı soyup yarım ay doğrayın.',
      'Zeytinyağında soğanı kavurun, doğranmış domatesi ekleyip 2 dakika pişirin.',
      'Kabakları, yıkanmış pirinci, tuzu ve az sıcak suyu ekleyin.',
      'Kapağı kapalı kısık ateşte 15-20 dakika pişirin.',
      'Dereotunu ekleyip soğumaya bırakın; yoğurtla servis edin.',
    ],
  ),

  // --- Salata ve mezeler ------------------------------------------------------
  'Çoban salata': recipe(
    [
      'Domates, salatalık ve biberleri küçük küpler halinde doğrayın.',
      'Soğanı ince doğrayıp tuzla ovun, suyunu sıkın.',
      'Tüm malzemeyi kıyılmış maydanozla birlikte bir kaseye alın.',
      'Servisten hemen önce zeytinyağı, limon suyu ve tuzla karıştırın.',
    ],
    'Tuzu servisten hemen önce ekleyin; erken tuzlanan salata su salar.',
  ),
  'Cacık': recipe(
    [
      'Salatalıkları küçük doğrayın ya da rendeleyin.',
      'Yoğurdu ezilmiş sarımsak ve tuzla çırpın; istediğiniz kıvam için soğuk su ekleyin.',
      'Salatalıkları ekleyip karıştırın.',
      'Üzerine kuru nane serpip zeytinyağı gezdirin; soğuk servis edin.',
    ],
  ),
  'Piyaz': recipe(
    [
      'Akşamdan ıslatılan fasulyeleri yumuşayana ama dağılmayana kadar haşlayıp süzün ve soğutun.',
      'Soğanı piyazlık doğrayıp tuzla ovun ve suyunu sıkın.',
      'Yumurtaları haşlayıp dilimleyin.',
      'Fasulye, soğan ve kıyılmış maydanozu karıştırın.',
      'Zeytinyağı, sirke, limon suyu ve tuzla sos hazırlayıp salataya ekleyin.',
      'Üzerini yumurta dilimleriyle süsleyin.',
    ],
    'Antalya usulü için sosa bir kaşık tahin ekleyebilirsiniz.',
  ),
  'Havuç tarator': recipe(
    [
      'Havuçları rendeleyin.',
      'Zeytinyağında havuçları yumuşayana kadar 8-10 dakika soteleyin ve soğutun.',
      'Yoğurdu ezilmiş sarımsak ve tuzla çırpın.',
      'Havuçları ve dövülmüş cevizin çoğunu yoğurda ekleyip karıştırın.',
      'Üzerini kalan cevizle süsleyip soğuk servis edin.',
    ],
  ),
  'Gavurdağı salatası': recipe(
    [
      'Domatesleri çekirdeklerini ayıklayıp çok küçük doğrayın.',
      'Biberleri, soğanı ve maydanozu da ince ince kıyın.',
      'Cevizi iri parçalar halinde kırın.',
      'Tüm malzemeyi bir kaseye alın.',
      'Zeytinyağı, nar ekşisi, sumak, pul biber ve tuzla sos hazırlayıp salataya ekleyin.',
    ],
  ),
  'Mercimek köftesi': recipe(
    [
      'Mercimeği üzerini iki parmak geçecek kadar suyla dağılana ve suyunu çekene kadar pişirin.',
      'Ocaktan alıp hemen ince bulguru ekleyin, karıştırıp kapağı kapalı 20 dakika demlendirin.',
      'Soğanı yağda kavurun; salçaları ekleyip 1-2 dakika çevirin.',
      'Kavrulmuş soğanı, kimyon, pul biber ve tuzu bulgurlu karışıma ekleyip ılıkken iyice yoğurun.',
      'İnce kıyılmış taze soğan ve maydanozu ekleyip karıştırın.',
      'Islak elle avuç içinde sıkarak şekil verin; marul ve limonla servis edin.',
    ],
  ),
  'Kısır': recipe(
    [
      'İnce bulguru bir kaba alıp üzerini geçecek kadar sıcak su dökün; kapağı kapalı 15 dakika bekletin.',
      'Salçaları ekleyip elinizle iyice yoğurun.',
      'İnce kıyılmış taze soğan, maydanoz ve isteğe göre nane ekleyin.',
      'Zeytinyağı, nar ekşisi, limon suyu, pul biber ve tuzla tatlandırıp karıştırın.',
      'Marul yapraklarıyla servis edin.',
    ],
  ),
  'Yoğurtlu semizotu': recipe(
    [
      'Semizotlarını bol suda yıkayıp kalın saplarını ayıklayın ve iri doğrayın.',
      'Yoğurdu ezilmiş sarımsak ve tuzla çırpın.',
      'Semizotlarını yoğurtla karıştırın.',
      'Üzerine zeytinyağı gezdirip hemen servis edin.',
    ],
  ),
  'Patlıcan salatası': recipe(
    [
      'Patlıcanları çatalla birkaç yerinden delip ocakta ya da fırında kabukları kömürleşene kadar közleyin.',
      'Sıcakken kabuklarını soyup süzgeçte acı sularını süzdürün.',
      'Patlıcanları bıçakla ince kıyın.',
      'Ezilmiş sarımsak, zeytinyağı, limon suyu ve tuzla karıştırın.',
      'Kıyılmış maydanozla süsleyip servis edin.',
    ],
  ),
  'Mevsim salata': recipe(
    [
      'Marul ve rokayı yıkayıp iyice kurulayın, elle ya da bıçakla doğrayın.',
      'Havucu rendeleyin, kırmızı lahanayı ince kıyın.',
      'Tüm yeşillik ve sebzeleri geniş bir kaseye alın.',
      'Zeytinyağı, limon suyu, nar ekşisi ve tuzu çırpıp servisten hemen önce salataya ekleyin.',
    ],
  ),

  // --- Tatlılar ---------------------------------------------------------------
  'Sütlaç': recipe(
    [
      'Pirinci yıkayıp az suyla yumuşayana kadar haşlayın.',
      'Sütü ekleyip kaynamaya bırakın.',
      'Pirinç ununu az soğuk sütle açın; kaynayan süte sürekli karıştırarak ekleyin.',
      'Şekeri ekleyip kısık ateşte, dibi tutmaması için karıştırarak 15-20 dakika koyulaşana kadar pişirin.',
      'Vanilyayı ekleyip kaselere paylaştırın.',
      'Fırın sütlacı için kaseleri suyla doldurulmuş tepsiye dizip fırının üst ızgarasında üzeri kızarana kadar pişirin. Soğutup servis edin.',
    ],
  ),
  'İrmik helvası': recipe(
    [
      'Süt ve şekeri bir tencerede şeker eriyene kadar ısıtın.',
      'Başka bir tencerede tereyağını eritip fıstıkları ekleyin.',
      'İrmiği ekleyip kısık ateşte, sürekli karıştırarak açık kahverengi olana ve kokusu çıkana kadar 15-20 dakika kavurun.',
      'Sıcak şekerli sütü dikkatlice ekleyin; buhar çıkacağı için yüzünüzü uzak tutun.',
      'Karıştırarak sütü çektirin, ocaktan alıp kapağın altına kağıt havlu koyarak 15 dakika demlendirin.',
    ],
    'İrmiği acele etmeden kısık ateşte kavurmak helvanın lezzetini belirler.',
  ),
  'Revani': recipe(
    [
      'Önce şerbeti hazırlayın: şeker ve suyu kaynatın, 10 dakika pişirip limon suyunu ekleyin ve tamamen soğutun.',
      'Fırını 180 °C’ye ısıtın.',
      'Yumurta ve şekeri köpük köpük olana kadar çırpın; yoğurdu ekleyin.',
      'İrmik, un ve kabartma tozunu ekleyip spatulayla karıştırın.',
      'Yağlanmış tepsiye dökün ve üzeri kızarana kadar 30-35 dakika pişirin.',
      'Sıcak revaniyi dilimleyip üzerine soğuk şerbeti dökün; şerbeti çekene kadar bekletin.',
    ],
    'Şerbet soğuk, tatlı sıcak olmalı; aksi halde revani hamurlaşır.',
  ),
  'Kabak tatlısı': recipe(
    [
      'Bal kabağını soyup iri dilimler halinde kesin.',
      'Geniş bir tencereye dizip üzerine şekeri serpin; akşamdan bekleterek suyunu salmasını sağlayın.',
      'Ertesi gün suyu eklemeden, kapağı kapalı kısık ateşte kabaklar yumuşayıp şerbetlenene kadar 40-50 dakika pişirin.',
      'Tencerede soğutun.',
      'Üzerine tahin gezdirip dövülmüş ceviz serperek servis edin.',
    ],
  ),
  'Şekerpare': recipe(
    [
      'Şeker ve suyu kaynatıp 15 dakika pişirin, limon suyunu ekleyip şerbeti soğumaya bırakın.',
      'Oda sıcaklığındaki tereyağı, pudra şekeri ve yumurtayı krema kıvamına gelene kadar çırpın.',
      'İrmik ve unu ekleyip ele yapışmayan yumuşak bir hamur yoğurun.',
      'Ceviz büyüklüğünde toplar yapıp tepsiye aralıklı dizin; isteğe göre ortalarına birer fındık bastırın.',
      '180 °C fırında altları kızarana kadar 25-30 dakika pişirin.',
      'Sıcak şekerparelerin üzerine soğuk şerbeti dökün ve şerbeti çekene kadar bekletin.',
    ],
  ),
  'Keşkül': recipe(
    [
      'Bademi kaynar suda 5 dakika bekletip kabuklarını soyun ve ince çekin.',
      'Sütü ve şekeri tencerede ısıtın.',
      'Pirinç ununu az soğuk sütle açıp sürekli karıştırarak tencereye ekleyin.',
      'Çekilmiş bademi ekleyip kısık ateşte koyulaşana kadar 15 dakika pişirin.',
      'Kaselere paylaştırıp soğutun; üzerine hindistan cevizi serperek servis edin.',
    ],
  ),
  'Un helvası': recipe(
    [
      'Süt ve şekeri şeker eriyene kadar ısıtın.',
      'Tencerede tereyağını eritip unu ekleyin.',
      'Kısık ateşte, sürekli karıştırarak un kızarıp fındık kokusu gelene kadar 20-25 dakika kavurun.',
      'Sıcak şekerli sütü dikkatlice ekleyip hızla karıştırın.',
      'Karışım tencereden ayrılınca ocaktan alın; kaşıkla şekil verip servis edin.',
    ],
  ),
  'Ayva tatlısı': recipe(
    [
      'Ayvaları ikiye kesip çekirdek yataklarını oyun; çekirdekleri atmayın.',
      'Ayvaları kesik yüzleri yukarı bakacak şekilde tencere ya da fırın kabına dizin, üzerlerine şekeri serpin.',
      'Karanfilleri ve tülbente bağladığınız çekirdekleri ekleyin; ayvaların yarısına gelecek kadar su koyun.',
      'Kapağı kapalı kısık ateşte ya da 180 °C fırında ayvalar yumuşayıp kızıllaşana kadar 50-60 dakika pişirin.',
      'Soğuyunca kaymak ve cevizle servis edin.',
    ],
    'Çekirdekleri birlikte pişirmek ayvaya o güzel kızıl rengi verir.',
  ),

  // --- Kahvaltılıklar ---------------------------------------------------------
  'Menemen': recipe(
    [
      'Biberleri ince doğrayın, domatesleri rendeleyin ya da küçük doğrayın.',
      'Tavada tereyağını eritip biberleri yumuşayana kadar soteleyin.',
      'Domatesleri ekleyip suyunu biraz çekene kadar 5 dakika pişirin; tuz ve pul biber ekleyin.',
      'Yumurtaları kırıp ister hafifçe karıştırın, ister sarısını bozmadan pişirin.',
      'Yumurtalar istediğiniz kıvama gelince hemen ocaktan alıp sıcak servis edin.',
    ],
    'Yumurtayı eklemeden domatesin suyunu çektirirseniz menemen sulu olmaz.',
  ),
  'Sucuklu yumurta': recipe(
    [
      'Sucuğu ince halkalar halinde doğrayın.',
      'Tavada az tereyağıyla sucukları kendi yağını salana kadar iki yüzünü çevirin.',
      'Yumurtaları sucukların arasına kırın.',
      'Kapağı kapalı kısık ateşte beyazlar pişene kadar 3-4 dakika pişirin.',
    ],
  ),
  'Pişi': recipe(
    [
      'Ilık sütte mayayı ve şekeri eritin.',
      'Un ve tuzla karıştırıp ele yapışmayan yumuşak bir hamur yoğurun.',
      'Üzerini örtüp ılık bir yerde iki katına çıkana kadar yaklaşık 1 saat mayalandırın.',
      'Yağlı elle hamurdan parçalar koparıp yassı şekil verin, ortalarını delin.',
      'Kızgın yağda iki yüzü de kabarıp kızarana kadar kızartın.',
      'Kağıt havluya alıp peynir, reçel ya da bal ile servis edin.',
    ],
  ),
  'Gözleme': recipe(
    [
      'Ispanakları ince doğrayıp tuzla ovun ve suyunu sıkın; ufalanmış peynirle karıştırın.',
      'Yufkayı serip yarısına harcı yayın ve diğer yarısını üzerine katlayın.',
      'Kenarlarını bastırıp kapatın.',
      'Sac ya da geniş tavada iki yüzünü tereyağı sürerek kızarana kadar pişirin.',
      'Dilimleyip ayranla servis edin.',
    ],
  ),
  'Çılbır': recipe(
    [
      'Yoğurdu ezilmiş sarımsak ve tuzla çırpıp oda sıcaklığına getirin; servis tabaklarına yayın.',
      'Geniş bir tencerede suyu kaynatın, isteğe göre bir kaşık sirke ekleyin ve ateşi kısın.',
      'Yumurtaları önce bir kaseye kırın, suyu kaşıkla döndürüp ortasına yavaşça bırakın.',
      'Beyazlar pişip sarısı akışkan kalana kadar 3 dakika poşe edin; delikli kepçeyle yoğurdun üzerine alın.',
      'Tereyağını eritip pul biber ekleyin ve yumurtaların üzerine gezdirin.',
    ],
    'Su fokur fokur kaynamamalı; hafif titreyen su yumurtanın dağılmasını önler.',
  ),
  'Peynirli omlet': recipe(
    [
      'Yumurtaları süt, tuz ve karabiberle çırpın.',
      'Tavada tereyağını orta ateşte eritip yumurtaları dökün.',
      'Kenarları pişmeye başlayınca spatulayla içe doğru çekerek pişmemiş kısmı tavaya yayın.',
      'Üst yüzü hâlâ hafif nemliyken peynir ve kıyılmış maydanozu bir yarısına serpin.',
      'Omleti ikiye katlayıp 1 dakika daha pişirin ve servis edin.',
    ],
  ),
  'Haşlanmış yumurta': recipe(
    [
      'Yumurtaları buzdolabından önceden çıkarın.',
      'Tencereye yerleştirip üzerini geçecek kadar soğuk su ekleyin.',
      'Su kaynayınca ateşi kısın: rafadan için 3-4 dakika, kayısı kıvamı için 6-7 dakika, katı için 9-10 dakika pişirin.',
      'Hemen soğuk suya alın; soyması kolaylaşır.',
    ],
  ),
  'Kaşarlı tost': recipe(
    [
      'Ekmek dilimlerinin arasına rendelenmiş ya da dilimlenmiş kaşarı yerleştirin.',
      'Ekmeklerin dış yüzlerine ince tereyağı sürün.',
      'Tost makinesinde ya da kapaklı tavada kaşar eriyip ekmek kızarana kadar pişirin.',
      'Sıcakken ikiye kesip servis edin.',
    ],
  ),
}
