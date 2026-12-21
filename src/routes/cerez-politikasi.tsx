import { pageHead } from "@/lib/seo";
import { IS_STATIC } from "@/lib/runtime";
import { createFileRoute, Link } from "@tanstack/react-router";
import { openCookieSettings } from "@/components/CookieConsent";
import { CompanyCard, LegalPage, LegalSection } from "@/components/LegalPage";

export const Route = createFileRoute("/cerez-politikasi")({
  head: () => pageHead("/cerez-politikasi"),
  component: CerezPolitikasi,
});

const allRows = [
  { name: "Barındırma çerezi", kind: "Çerez", purpose: "Barındırma sağlayıcımız kesinlikle gerekli tek bir çerez yerleştirir. Yüklediğiniz her sayfanın sitenin aynı sürümünden gelmesini sağlar. Sizinle ilgili hiçbir bilgi içermez.", life: "7 gün içinde sona erer" },
  { name: "diyartas-portal-oturum", kind: "localStorage (“Beni Hatırla” seçiliyse) veya sessionStorage", purpose: "Kurumsal portal oturumunuzu açık tutar: oturum anahtarı (token) ile müşteri kodu, firma adı, şube ve dönem bilgisi.", life: "“Çıkış Yap”a basana kadar; “Beni Hatırla” seçili değilse sekme kapanınca silinir" },
  { name: "diyartas-portal-ayarlar", kind: "localStorage", purpose: "Portalda seçtiğiniz tema (açık/koyu) ve yazı boyutunu hatırlar.", life: "Siz silene kadar" },
  { name: "cookie_consent_analytics, cookie_consent_advertising", kind: "localStorage", purpose: "Analitik ve pazarlama için verdiğiniz çerez tercihini hatırlar.", life: "Reddettiyseniz 6 ay, kabul ettiyseniz 12 ay" },
] as const;
// Barındırma çerezi ve Lovable analitiği yalnızca Lovable üzerinde yayınlanan sürümde vardır.
const rows = IS_STATIC ? allRows.filter((r) => r.name !== "Barındırma çerezi") : allRows;

function CerezPolitikasi() {
  return (
    <LegalPage title="Çerez Politikası" intro="Bu sayfa, diyartaskargo.com.tr sitesini ziyaret ettiğinizde tarayıcınızda hangi çerezlerin ve benzeri kayıtların, hangi amaçla tutulduğunu açıklar.">
      <LegalSection title="1. Veri Sorumlusu">
        <CompanyCard />
      </LegalSection>

      <LegalSection title="2. Zorunlu Çerezler ve Portal Oturumu Kayıtları">
        <p>Aşağıdaki kayıtlar sitenin ve kurumsal müşteri portalının çalışması için gereklidir; bu nedenle çerez tercihlerinden kapatılamaz. Portal kayıtları yalnızca portala giriş yaptığınızda oluşur.</p>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-muted text-xs uppercase text-secondary">
              <tr><th className="p-3">Kayıt</th><th className="p-3">Tür</th><th className="p-3">Amaç</th><th className="p-3">Süre</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.name} className="align-top">
                  <td className="p-3 font-semibold text-secondary">{r.name}</td><td className="p-3">{r.kind}</td><td className="p-3">{r.purpose}</td><td className="p-3">{r.life}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LegalSection>

      <LegalSection title="3. Analitik">
        {IS_STATIC ? (
          <p>Ziyaret istatistikleri yalnızca “Analitik Çerezler” tercihini açmanız hâlinde, aşağıda açıklanan Google Analytics ile tutulur. Tercih kapalıyken sitede analitik ölçümü yapılmaz. Tarayıcınız Global Privacy Control sinyali gönderiyorsa ölçüm hiçbir zaman çalışmaz.</p>
        ) : (
          <>
        <p>Ziyaret istatistikleri için Lovable'ın analitik hizmetini kullanıyoruz. Bu hizmet çerez kullanmaz, cihazınıza hiçbir şey kaydetmez, IP adresinizi saklamaz ve sizi tanımlamaz. Lovable bu verileri bizim adımıza toplar. Verileri nasıl işlediği <a href="https://lovable.dev/privacy" target="_blank" rel="noopener">Lovable'ın gizlilik politikasında</a> açıklanmıştır.</p>
        <p>Kaydedilenler: ziyaret edilen sayfalar, ziyaretçinin siteye nereden geldiği, ülkesi, tarayıcısı, işletim sistemi ve cihaz türü, sitede kalma süresi, sayfaların yüklenme hızı, hatalar ve tıklanan düğme ile bağlantılar. Ayrıntılı veriler 90 gün, günlük özetler bir yıl saklanır.</p>
        <p>Tıklamaları yalnızca siz kabul ettikten sonra kaydederiz. Tarayıcınız Global Privacy Control sinyali gönderiyorsa tıklamaları hiçbir zaman kaydetmeyiz. Tercihiniz tarayıcınızda, reddettiyseniz 6 ay, kabul ettiyseniz 12 ay saklanır.</p>
        <p>Temel ziyaret istatistiklerini, çerez bandında ne seçerseniz seçin her ziyaretçi için sayarız: ziyaret edilen sayfalar, sayfada kalma süresi, sayfa hızı ve hatalar. Bu işlem çerez kullanmaz ve sizi tanımlamaz.</p>
          </>
        )}
      </LegalSection>

      <LegalSection title="3.1. Google Analytics">
        <p>“Analitik Çerezler” tercihini açarsanız Google Analytics 4 (ölçüm kimliği G-S6C4PP9MYG) çalışır. Bu hizmet Google tarafından sağlanır ve tarayıcınıza <strong>_ga</strong> ile <strong>_ga_S6C4PP9MYG</strong> çerezlerini yerleştirir (2 yıla kadar saklanır). Ziyaret edilen sayfalar ile teklif formu gönderimi, WhatsApp ve telefon bağlantısı tıklamaları ölçülür; bu veriler Google'a aktarılır.</p>
        <p>Tercihi açmadığınız sürece Google Analytics betiği yüklenmez ve bu çerezler yerleştirilmez. Tercihinizi sonradan kapatırsanız ölçüm durdurulur.</p>
      </LegalSection>

      <LegalSection title="4. Pazarlama ve Reklam Çerezleri">
        <p>Şu an sitemizde üçüncü taraf reklam çerezi kullanılmamaktadır.</p>
        <p>İleride reklamlarımızın sonuçlarını ölçmek için bir reklam ölçüm aracı (ör. Google Ads) eklenirse, bu araç yalnızca “Pazarlama Çerezleri” tercihini açmanız hâlinde çalışır ve bu sayfa buna göre güncellenir. Onayınız yoksa arama, WhatsApp ve teklif düğmelerine tıklamanız reklam ölçümüne iletilmez.</p>
      </LegalSection>

      <LegalSection title="5. Üçüncü Taraf İçerik ve Bağlantılar">
        <ul>
          <li><strong>Google Fonts:</strong> Sitedeki yazı tipleri Google sunucularından yüklenir; bu sırada tarayıcınız, IP adresiniz dâhil teknik bağlantı bilgilerini Google'a iletir.</li>
          <li><strong>WhatsApp ve Google Haritalar bağlantıları:</strong> Bu bağlantılara tıkladığınızda ilgili hizmetin sitesine veya uygulamasına geçersiniz; orada o hizmetin kendi çerez ve gizlilik koşulları geçerlidir.</li>
        </ul>
      </LegalSection>

      <LegalSection title="6. Tercihlerinizi Yönetme">
        <p>Analitik ve pazarlama tercihlerinizi dilediğiniz zaman değiştirebilirsiniz. Her iki tercih de siz açmadıkça kapalıdır.</p>
        <button type="button" onClick={openCookieSettings} className="rounded-md bg-secondary px-5 py-3 font-bold text-secondary-foreground transition hover:opacity-90">Çerez Tercihlerini Aç</button>
        <p>Ayrıca tarayıcınızın ayarlarından çerezleri ve site verilerini silebilirsiniz. Portal oturumu kayıtlarını silerseniz portala yeniden giriş yapmanız gerekir.</p>
      </LegalSection>

      <LegalSection title="7. Kişisel Verileriniz ve Haklarınız">
        <p>Kişisel verilerinizin işlenmesine ve 6698 sayılı Kanun'un 11. maddesi kapsamındaki haklarınıza ilişkin bilgi için <Link to="/kvkk-aydinlatma">KVKK Aydınlatma Metni</Link>'ni inceleyebilirsiniz.</p>
      </LegalSection>
    </LegalPage>
  );
}
