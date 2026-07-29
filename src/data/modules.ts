/**
 * 13 modülün tek doğruluk kaynağı.
 *
 * İçerik ana ürün deposundaki belgelerden türetilmiştir
 * (`3CP_Yetenek_Seti_ve_Ekran_Listesi.md` · `docs/plan/v1-faz-plani.md` ·
 * `PRODUCT.md`). Buraya yalnız o belgelerde YAZAN şey girer — traction
 * metriği, müşteri sayısı ve tasarruf oranı iddiası YOKTUR.
 *
 * `/moduller` ve `/moduller/:slug` sayfalarının tamamı buradan render edilir.
 */

export interface ModuleScreen {
  /** Panel içindeki gerçek rota. */
  path: string;
  label: string;
}

export interface ModuleMechanic {
  title: string;
  body: string;
}

export interface ModuleDoc {
  slug: string;
  /** 'Faz 0' … 'Faz 10' veya 'Hat B1'. */
  faz: string;
  title: string;
  /** Tek satır — kart üstünde ve sayfa başlığının altında görünür. */
  tagline: string;
  /** Bu modül hangi somut sıkıntıyı bitiriyor. */
  problem: string;
  /** İki-üç cümlelik açıklama. */
  summary: string;
  screens: ModuleScreen[];
  /** "Nasıl var ediliyor" — kararın kendisi, klişe değil. */
  mechanics: ModuleMechanic[];
  /** Varsa misafire bakan yüzey. */
  guestSurface?: string;
}

export const MODULES: ModuleDoc[] = [
  {
    slug: 'kimlik-ve-yetki',
    faz: 'Faz 0',
    title: 'Kimlik ve Yetki',
    tagline: 'Kimin neyi görebildiği, tahmine bırakılmaz.',
    problem:
      'Zincirlerde yetki genelde "müdür her şeyi görür" diye çözülür. Sonra bir şube müdürü başka şubenin müşteri listesini indirir ve kimse fark etmez.',
    summary:
      'Şirket → marka → şube → departman hiyerarşisi ve bu hiyerarşi üzerine kurulmuş bir izin matrisi. Sabit rol seti yok: her kiracı kendi rollerini modül × kapsam × aksiyon kırılımında tanımlar.',
    screens: [
      { path: '/iam/organization', label: 'Marka, şube ve departman tanımlama' },
      { path: '/iam/users', label: 'Kullanıcı listesi ve davet' },
      { path: '/iam/roles', label: 'Rol ve izin matrisi' },
      { path: '/iam/masking', label: 'Maskeleme politikası' },
      { path: '/iam/audit', label: 'Erişim ve değişiklik kaydı' },
    ],
    mechanics: [
      {
        title: 'Maskeleme alıcıya göre değişir',
        body: 'Aynı telefon numarası şube operatörüne, çağrı merkezi agent\'ına ve POS entegrasyonuna farklı görünür. Politika alan × alıcı tipi ızgarasında yönetilir. Politikası tanımlanmamış bir alan varsayılan olarak gizlidir — açık unutulmaz, kapalı unutulur.',
      },
      {
        title: 'Askıya alma anında etkilidir',
        body: 'Bir kullanıcı askıya alındığında yalnız yeni girişi engellenmez; zaten basılmış oturum anahtarı da anında yetkisizleşir, çünkü izin çözümü canlı kullanıcı durumuna bakar.',
      },
      {
        title: 'Denetim kaydı kendisi veri sızdırmaz',
        body: 'Kim ne zaman neyi gördü kaydı tutulur, ama kaydın kendisi kişisel veri taşımaz. Denetlenebilirlik uğruna ikinci bir sızıntı yüzeyi açılmaz.',
      },
    ],
  },
  {
    slug: 'kisi-karti',
    faz: 'Faz 1',
    title: 'Kişi Kartı',
    tagline: 'Aynı müşteri, kaç kanaldan gelirse gelsin tek kayıt.',
    problem:
      'Aynı kişi ankette bir, çağrı merkezinde bir, kampanyada bir kez daha kaydedilir. Üç kayıt, üç ayrı geçmiş, tek müşteri.',
    summary:
      'Telefon numarası birincil anahtar olan kanonik müşteri profili. E-posta, uygulama kullanıcısı ve dış sistem kimlikleri ikincil tanımlayıcı olarak bağlanır; birleştirme ve tekilleştirme mantığı çekirdekte.',
    screens: [
      { path: '/customers', label: 'Arama ve listeleme' },
      { path: '/customers/[id]', label: '360° kişi kartı detayı' },
      { path: '/customers/new', label: 'Hızlı kart oluşturma' },
    ],
    mechanics: [
      {
        title: 'Rıza defteri değiştirilemez',
        body: 'İzinler zaman damgalı ve değiştirilemez bir defterde tutulur. "Ne zaman izin verdi" sorusunun cevabı sonradan düzenlenemez — KVKK açısından anlamlı olan tek biçim budur.',
      },
      {
        title: 'Dışa aktarımda maskesiz yol yoktur',
        body: 'CSV indirme ayrı bir izin ister ve her indirme denetime yazılır. Dosya ekrandaki maskeleme kuralının aynısını uygular; gizli alan dosyada kolon olarak bile bulunmaz.',
      },
      {
        title: 'Silme talebi zinciri baştan sona temizler',
        body: 'KVKK silme talebi yalnız kartı değil, geri bildirim metinlerini, vektör kayıtlarını ve çağrı notlarını da kapsayan bir zincir tetikler.',
      },
    ],
  },
  {
    slug: 'anket',
    faz: 'Faz 2',
    title: 'Anket ve NPS',
    tagline: 'Masadaki karekod ile başlayan tek dokunuşluk geri bildirim.',
    problem:
      'Anket linki gönderilir, kimse doldurmaz. Doldurmama sebebi genelde anketin kendisi değil, girişteki üyelik ve doğrulama duvarıdır.',
    summary:
      'Altı soru tipiyle çalışan soru seti kurucusu, taslak → yayında → kapalı yayın döngüsü ve şube/marka/kampanya bazlı karekod üretimi. Misafir tarafı mobil öncelikli ve kiracının markasını basar.',
    screens: [
      { path: '/surveys/templates', label: 'Soru seti kurucusu' },
      { path: '/surveys/qr-codes', label: 'Karekod üretimi' },
      { path: '/surveys/distributions', label: 'Dağıtım' },
      { path: '/surveys/nps', label: 'NPS panosu' },
      { path: '/surveys/templates/[id]/analytics', label: 'Şablon bazlı analiz' },
    ],
    guestSurface: 'Misafir anketi ayrı bir yüzeydir — üyelik istemez, uygulama indirtmez.',
    mechanics: [
      {
        title: 'Anonim öncelikli toplama',
        body: 'Anket varsayılan olarak kimlik istemeden doldurulur. Zorunlu doğrulama kodu yok: kod istemek tamamlanma oranını düşürür ve mesaj maliyeti yaratır. Kimlik yalnız müşteri geri aranmak isterse, ayrı ve açık rızayla alınır.',
      },
      {
        title: 'Düşük puan kendiliğinden şikayete döner',
        body: 'Eşiğin altındaki puan operatörün bir şey yapmasını beklemeden şikayet kaydına dönüşür. Kötü deneyimin panelde görünmesi, birinin raporu açmasına bağlı değildir.',
      },
      {
        title: 'Yorum yönlendirmesi ayrıştırılmaz',
        body: 'Google yorum bağlantısı tüm yanıtlayanlara aynı şekilde sunulur. Yalnız memnun olanı yönlendirip memnuniyetsizi ayırmak platform politikasına aykırıdır ve yaptırım riski taşır.',
      },
    ],
  },
  {
    slug: 'yapay-zeka',
    faz: 'Faz 3',
    title: 'Geri Bildirim Zekâsı',
    tagline: 'Serbest metni kategoriye, duyguya ve önceliğe çeviren katman.',
    problem:
      'Bin yorum toplanır, kimse okumaz. Okunsa bile elle etiketleme iki gün sürer ve iki kişi aynı yorumu farklı etiketler.',
    summary:
      'Anket serbest metni ve dış platform yorumları tek havuzda toplanır; benzerlik araması ve örnek tabanlı sınıflandırma ile kategori, duygu ve kritiklik atanır. Aynı katman marka sesi ve komut şablonu yönetimini de taşır.',
    screens: [
      { path: '/feedback', label: 'Geri bildirim havuzu' },
      { path: '/feedback/taxonomies', label: 'Kategori taksonomisi' },
      { path: '/feedback/review', label: 'İnceleme kuyruğu' },
      { path: '/feedback/insights', label: 'Grafikler ve eğilim' },
      { path: '/feedback/alerts', label: 'Kritik uyarı akışı' },
      { path: '/llm/brand-voice', label: 'Marka sesi editörü' },
      { path: '/llm/prompts', label: 'Komut şablonu editörü' },
      { path: '/llm/usage', label: 'Kullanım ve maliyet' },
    ],
    mechanics: [
      {
        title: 'Emin değilse insana sorar',
        body: 'Güven eşiğinin altında kalan kayıt otomatik etiketlenmez, inceleme kuyruğuna düşer. İnsanın yaptığı düzeltme örnek havuzuna geri akar; sistem model eğitmeden, kullanıldıkça iyileşir.',
      },
      {
        title: 'Boş havuz sorunu baştan çözülmüş',
        body: 'Yeni bir kiracıda örnek havuzu boştur. Bu durumda sektör-genel örnek seti ve taksonomiye dayalı bir yedek yol devreye girer; sınıflandırma ilk günden çalışır, düşük güvenle işaretlenerek.',
      },
      {
        title: 'Gömme modeli kiracı düzeyinde kilitli',
        body: 'Farklı modellerin ürettiği vektörler aynı uzayda değildir, bu yüzden karşılaştırılamazlar. Model modül bazında değiştirilemez; değiştirilirse tüm havuzun yeniden işlenmesi gerekir.',
      },
      {
        title: 'Ses tonu markanın kendisinindir',
        body: 'Çok markalı zincirlerde her marka kendi tonunu, yasaklı kelimelerini ve platform varyasyonlarını bağımsız yönetir. Aynı marka için yorum yanıtı ile mesaj farklı tonda olabilir.',
      },
    ],
  },
  {
    slug: 'entegrasyon',
    faz: 'Faz 4',
    title: 'Entegrasyon Çatısı',
    tagline: 'Yeni bir POS eklemek çekirdeği değiştirmez.',
    problem:
      'Her yeni tedarikçi entegrasyonu, çekirdek kodun içine bir istisna daha yazmak demektir. Beşinci entegrasyondan sonra kimse dokunamaz.',
    summary:
      'Bütün dış sistemler aynı adaptör arayüzünün birer uygulaması olarak eklenir. POS ve çağrı merkezi referans adaptörleri v1 içinde yazılmıştır; yeni bir tedarikçi yeni bir adaptör demektir, çekirdek sabit kalır.',
    screens: [
      { path: '/integrations', label: 'Bağlı adaptörler' },
      { path: '/integrations/new', label: 'Adaptör tanımlama' },
      { path: '/integrations/logs', label: 'Hata ve çağrı kaydı' },
      { path: '/integrations/iys', label: 'İYS eşitleme durumu' },
    ],
    mechanics: [
      {
        title: 'Dış sistemin kimliği kullanıcıdan ayrıdır',
        body: 'Entegrasyonlar kullanıcı oturumuyla değil, kendi anahtarlarıyla bağlanır. Anahtar yetenek-kilitlidir, kesintisiz döndürülebilir, anında iptal edilebilir ve her kullanımı — reddedilse bile — denetime yazılır.',
      },
      {
        title: 'Uyuşmazlık listesi veri taşımaz',
        body: 'İYS eşitleme ekranı hangi kayıtların uyuşmadığını gösterir ama satırlarında kişisel veri bulunmaz: yalnız referans, kanal ve sebep.',
      },
    ],
  },
  {
    slug: 'sikayet',
    faz: 'Faz 5',
    title: 'Şikayet Yönetimi',
    tagline: 'Açılan kaydın sahibi bellidir, süresi işler.',
    problem:
      'Şikayet bir e-postada başlar, bir WhatsApp grubunda devam eder, kimsenin üstünde kalmaz. "Ne oldu bu işe" sorusunun cevabı kimsede yoktur.',
    summary:
      'Kanaldan bağımsız kayıt girişi, atama ve devretme akışı, liste/pano geçişi, süre takibi ve kural motoru. Yanıt taslağını yapay zekâ hazırlar, gönderme kararını insan verir.',
    screens: [
      { path: '/complaints', label: 'Liste ve pano' },
      { path: '/complaints/[id]', label: 'Detay ve atama' },
      { path: '/complaints/routing-rules', label: 'Yönlendirme kuralları' },
      { path: '/complaints/sla-rules', label: 'Süre kuralları' },
      { path: '/complaints/closure-queue', label: 'Kapanış onay kuyruğu' },
      { path: '/complaints/reports', label: 'Raporlar' },
    ],
    guestSurface: 'Halka açık şikayet formu kimlik istemez; konu listesi kiracının kendi kurallarından gelir.',
    mechanics: [
      {
        title: 'Kural motoru üç parçadan ibarettir',
        body: 'Tetikleyici → koşul → aksiyon. Hedef bir kullanıcı ya da bir departman olabilir. Departman burada yalnız yönlendirme hedefidir; yetki kapsamı değildir — bu ayrım bilinçlidir.',
      },
      {
        title: 'Taslak öneridir, gönderi değil',
        body: 'Yapay zekâ yanıt taslağı üretir ve ajanın önüne koyar. Otomatik gönderim yoktur: müşteriye giden cümlenin sorumluluğu bir insandadır.',
      },
      {
        title: 'Kapanış onayı isteğe bağlıdır',
        body: 'Çözüldü işaretlenen kaydın ikinci bir onaydan geçmesi, açılıp kapatılabilen bir kiracı ayarıdır. Kapalıyken kapanış doğrudan yapılır.',
      },
    ],
  },
  {
    slug: 'cagri-merkezi',
    faz: 'Faz 6',
    title: 'Çağrı Merkezi Köprüsü',
    tagline: 'Telefon çaldığında kart zaten ekranda.',
    problem:
      'Agent önce "adınızı alabilir miyim" diye sorar, sonra arama yapar, sonra geçmişi bulmaya çalışır. Müşteri bu sırada üçüncü kez anlatır.',
    summary:
      'Gelen numara kişi kartıyla eşleşir ve agentın ekranına maskeli olarak düşer. Tanınmayan numara için hızlı kart açılır, rıza telefon üzerinden alınır, çağrı geçmişi karta yazılır.',
    screens: [
      { path: '/call-center', label: 'Agent ekranı' },
      { path: '/call-center/reports', label: 'Çağrı raporları' },
    ],
    mechanics: [
      {
        title: 'Ekrana düşen kart maskelidir',
        body: 'Agent profili kendi maskeleme politikasına tabidir. Çağrı merkezi çalışanı, şube müdürünün gördüğü alanların tamamını görmez — ve bu bir ayar değil, varsayılandır.',
      },
      {
        title: 'Giden arama numarayı göstermez',
        body: 'Kişi kartından yapılan giden aramada numara maskeli kalır; arama köprü üzerinden kurulur.',
      },
    ],
  },
  {
    slug: 'kampanya',
    faz: 'Faz 7',
    title: 'Kampanya ve Kupon',
    tagline: 'Kime gideceğini göndermeden önce görürsünüz.',
    problem:
      'Kampanya "tüm müşterilere" gider. İzin vermeyene de gider. Sonuç ölçülmez, bir dahaki sefere aynısı yapılır.',
    summary:
      'Kişi kartı, anket, şikayet ve etiketlere göre segment kurma; kupon havuzu üretimi ve yaşam döngüsü; POS\'a kupon aktarımı ve kullanım verisinin geri akışı.',
    screens: [
      { path: '/campaigns/segments', label: 'Segment kurucusu' },
      { path: '/campaigns/new', label: 'Kampanya tanımlama' },
      { path: '/campaigns/rules', label: 'Kampanya kuralları' },
      { path: '/campaigns/coupons', label: 'Kupon havuzu' },
      { path: '/campaigns/messaging-policies', label: 'İleti politikaları' },
      { path: '/campaigns/[id]', label: 'Performans' },
    ],
    mechanics: [
      {
        title: 'Önizleme, gönderimin kendisiyle aynı hesabı yapar',
        body: 'Segment kaydedilmeden önce tahmini kitle gösterilir — ve bunu gönderimin kullanacağı çözümleyicinin aynısı hesaplar. Örnek satırlar maskelidir. Sayı yanında "kaçına gerçekten ileti gider" de yazar: rızası ve iletişim bilgisi olanlar.',
      },
      {
        title: 'Tek çıkış kapısı',
        body: 'Hiçbir modül doğrudan mesaj göndermez. Tüm giden iletiler aynı kapıdan geçer ve orada iki kontrol vardır: kiracının kendi rıza kaydı ve İYS. Zamanlanmış gönderim gerçekten bekler.',
      },
    ],
  },
  {
    slug: 'kanal-dinleme',
    faz: 'Faz 8',
    title: 'Kanal Dinleme',
    tagline: 'Google, Yemeksepeti, sosyal medya — tek gelen kutusu.',
    problem:
      'Yorumlar beş ayrı panelde birikir. Kriz, birisi tesadüfen görene kadar kriz olmaz.',
    summary:
      'Çoklu platform yorum ve bahsetme toplama, birleşik gelen kutusu, marka tonuna uygun yanıt taslağı üretimi ve ayrı bir kriz akışı. Toplanan her şey aynı sınıflandırma hattından geçer.',
    screens: [
      { path: '/channels/platforms', label: 'Bağlı platformlar' },
      { path: '/channels/inbox', label: 'Birleşik gelen kutusu' },
      { path: '/channels/crisis', label: 'Kriz ve viral uyarı' },
      { path: '/channels/mentions/new', label: 'Manuel giriş' },
    ],
    mechanics: [
      {
        title: 'Entegrasyon derinliği platforma göre değişir',
        body: 'API erişimi açık ve makul olan platformlarda gerçek zamanlı otomatik toplama; kısıtlı olanlarda bahsetme düzeyinde toplama ve gerisi için manuel giriş. Kapasitenin olmadığı yerde otomasyon vaadi verilmez.',
      },
      {
        title: 'Kriz ayrı bir akıştır',
        body: 'Yüksek etkileşimli veya yoğun olumsuz bahsetmeler standart kritik uyarıdan ayrılır ve düşük gecikmeli kendi kuyruğuna düşer. Yüksek takipçili hesaplar öncelik kuyruğuna otomatik alınır.',
      },
    ],
  },
  {
    slug: 'raporlama',
    faz: 'Faz 9',
    title: 'Raporlama ve BI',
    tagline: 'Modüller arası tek pano, zamanlanmış rapor.',
    problem:
      'Her modülün kendi raporu vardır ve hiçbiri diğeriyle karşılaştırılamaz. Yönetim toplantısı için üç ekran açılır.',
    summary:
      'Modüller arası birleşik panolar, özel rapor kurucusu, dışa aktarım ve zamanlanmış e-posta raporları. Şube, bölge ve marka karşılaştırmalı performans analizi.',
    screens: [
      { path: '/reporting', label: 'Genel performans panosu' },
      { path: '/reporting/definitions', label: 'Rapor kurucusu' },
      { path: '/reporting/schedules', label: 'Zamanlanmış raporlar' },
    ],
    mechanics: [
      {
        title: 'Yönetici özeti doğal dilde',
        body: 'Rakam tablosunun yanında, aynı verinin cümleye çevrilmiş hâli üretilir. Rapor okumak isteyen okur, özet isteyen özeti alır.',
      },
    ],
  },
  {
    slug: 'loyalty',
    faz: 'Faz 10',
    title: 'Sadakat Motoru',
    tagline: 'Puan altyapısı, uygulama gelmeden hazır.',
    problem:
      'Sadakat programı POS sağlayıcısının içinde yaşar. Zincir kendi müşterisinin puan geçmişine sahip değildir.',
    summary:
      'Puan kazanma ve harcama kuralları, kademe sistemi, üyelik ile kişi kartının eşleşmesi ve satın alma geçmişinin karta yazılması. Sadakat olayları kampanya motorunu tetikleyebilir.',
    screens: [
      { path: '/loyalty/tiers', label: 'Kademe yönetimi' },
      { path: '/loyalty/rules/new', label: 'Puan kuralları' },
      { path: '/loyalty/rewards', label: 'Ödül tanımlama' },
      { path: '/loyalty/memberships', label: 'Üye dizini' },
      { path: '/loyalty/pos-sync', label: 'POS eşitleme durumu' },
    ],
    mechanics: [
      {
        title: 'Üyeyi bulmak için kişiyi bilmek gerekmez',
        body: 'Üye dizini üyelik numarasıyla arar. Elinde yalnız kart numarası olan operatör kişi kartına oradan köprülenir.',
      },
      {
        title: 'Gelecekteki uygulamanın arka yüzü',
        body: 'Sadakat katmanı, 3CP tamamlandıktan sonra ayrı bir proje olarak planlanan bağımsız uygulamanın veri tabanı ve iş kuralları olarak bilinçle önce kuruldu. Uygulama geldiğinde bağlanacak yüzey hazır olacak.',
      },
    ],
  },
  {
    slug: 'catalog',
    faz: 'Hat B1',
    title: 'Ürün Kataloğu',
    tagline: 'Kişi kartının yanındaki ikinci ana kayıt.',
    problem:
      'Şubenin fiyatı ERP\'de bir, menüde başka, kampanyada bambaşkadır. Hangisinin doğru olduğunu kimse bilmez.',
    summary:
      'Şube bazlı ürün ve fiyat yönetiminin merkezi. QR menü, kampanya, sadakat ve geri bildirim zekâsı ortak ürün kaynağı olarak burayı tüketir. ERP ara katmanlarının bağlanacağı besleme servisleri tanımlıdır.',
    screens: [
      { path: '/catalog/categories', label: 'Kategori ve ürün' },
      { path: '/catalog/option-groups', label: 'Varyant ve ek seçenekler' },
      { path: '/catalog/branch-matrix', label: 'Şube × ürün matrisi' },
      { path: '/catalog/imports', label: 'Besleme izleme' },
      { path: '/catalog/access', label: 'Servis kimlikleri' },
    ],
    mechanics: [
      {
        title: 'Varyant ile ek seçenek ayrımı nettir',
        body: 'Varyant fiyatı belirler — porsiyon, boy. Ek seçenek fiyata fark ekler. Bu ayrım yapılmadığında menü fiyatı ilk karmaşık üründe tutarsızlaşır.',
      },
      {
        title: 'Fiyat tarih etkilidir',
        body: 'Şube bazlı fiyat geçersiz kılma, geçerlilik tarihiyle birlikte tanımlanır. Zamlar gece yarısı elle girilmez.',
      },
      {
        title: 'Besleme servisi gerçek uçtur',
        body: 'ERP tarafındaki ara katmanların bağlanacağı uçlar 3CP içinde yazılmıştır: ürün ve fiyat güncelleme, tam veya artımlı eşitleme, doğrulama ve gerekçeli kabul/ret. Jenerik bir ERP adaptörü vaadi verilmez.',
      },
    ],
  },
  {
    slug: 'qr-menu',
    faz: 'Hat B2',
    title: 'QR Menü',
    tagline: 'Masadaki karekod, merkezden yönetilen menü.',
    problem:
      'Menü PDF olarak asılır. Fiyat değişince yeni PDF hazırlanır, şubeye gönderilir, biri asmayı unutur.',
    summary:
      'Şubeye özel karekod üretimi ve karekodun açtığı halka açık menü. İçerik katalogdan otomatik yansır: şubenin ürün seti ve fiyatı merkezden değişir, masadaki menü anında güncellenir.',
    screens: [
      { path: '/menu/layouts/[id]', label: 'Menü düzeni' },
      { path: '/menu/codes', label: 'Karekod yönetimi' },
    ],
    guestSurface:
      'Misafir menüsü mobil öncelikli: yapışkan kategori gezinmesi, varyant seçici, alerjen rozetleri, tükendi durumu.',
    mechanics: [
      {
        title: 'Anket karekodundan ayrıktır',
        body: 'Menü karekodunun kendi altyapısı vardır. Aynı masada iki farklı amaçlı karekod olabilir ve biri diğerinin istatistiğini bozmaz.',
      },
      {
        title: 'Tasarım motoru sonradan takılabilir',
        body: 'Menü çizimi bir yüzey arayüzünün arkasındadır. İleride özel tasarım motoru geldiğinde mevcut menü yeniden yazılmaz, arkasına takılır.',
      },
    ],
  },
];

export const MODULE_SLUGS = MODULES.map((m) => m.slug);

export function getModule(slug: string | undefined): ModuleDoc | undefined {
  return MODULES.find((m) => m.slug === slug);
}

/** Sıradaki/önceki modül — detay sayfasının altındaki gezinme için. */
export function moduleNeighbours(slug: string) {
  const i = MODULES.findIndex((m) => m.slug === slug);
  return {
    prev: i > 0 ? MODULES[i - 1] : undefined,
    next: i >= 0 && i < MODULES.length - 1 ? MODULES[i + 1] : undefined,
  };
}
