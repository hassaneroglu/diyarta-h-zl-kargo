import { createFileRoute, Link } from "@tanstack/react-router";
import { CompanyCard, LegalPage, LegalSection } from "@/components/LegalPage";
import { COMPANY } from "@/lib/site";

export const Route = createFileRoute("/kvkk-aydinlatma")({
  head: () => ({ meta: [
    { title: "KVKK Aydınlatma Metni | Diyartaş Kargo" },
    { name: "description", content: "Diyartaş Kargo'nun 6698 sayılı Kanun kapsamında kişisel verileri işleme amaçları, aktarımı ve ilgili kişi hakları." },
    { property: "og:title", content: "KVKK Aydınlatma Metni | Diyartaş Kargo" },
    { property: "og:description", content: "Kişisel verilerinizin hangi amaçlarla işlendiği ve haklarınızı nasıl kullanabileceğiniz." },
    { property: "og:type", content: "article" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: KvkkAydinlatma,
});

function KvkkAydinlatma() {
  return (
    <LegalPage title="KVKK Aydınlatma Metni" intro="Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (“KVKK”) 10. maddesi uyarınca, diyartaskargo.com.tr sitesi ve kurumsal müşteri portalı üzerinden işlenen kişisel verileriniz hakkında sizi bilgilendirmek için hazırlanmıştır.">
      <LegalSection title="1. Veri Sorumlusu">
        <CompanyCard />
      </LegalSection>

      <LegalSection title="2. İşlenen Kişisel Veriler">
        <ul>
          <li><strong>Fiyat teklifi / kurye çağırma formu:</strong> ad soyad, telefon, çıkış ili ve ilçesi, varış ili, yük tipi, ağırlık/desi bilgisi ve yazdığınız not.</li>
          <li><strong>Kargo takip sorgusu:</strong> girdiğiniz takip veya irsaliye numarası ve bu numaraya ait gönderi bilgileri.</li>
          <li><strong>Kurumsal müşteri portalı:</strong> müşteri kodu, şifre, dönem; firma adı ve şube bilgisi; gönderi, tesellüm fişi ve teslimat evrakı kayıtları (gönderici ve alıcı unvanı, il/ilçe, teslim alan kişinin adı soyadı, imzalı teslimat evrakı görüntüsü).</li>
          <li><strong>İletişim:</strong> telefon, WhatsApp veya e-posta ile bize ulaştığınızda paylaştığınız iletişim bilgileri ve mesaj içeriği.</li>
          <li><strong>Site kullanımı:</strong> <Link to="/cerez-politikasi">Çerez Politikası</Link>'nda açıklanan teknik kayıtlar ve ziyaret istatistikleri.</li>
        </ul>
      </LegalSection>

      <LegalSection title="3. İşleme Amaçları">
        <ul>
          <li>Teklif taleplerinizin değerlendirilmesi ve sizinle iletişime geçilmesi,</li>
          <li>Taşıma hizmetinin sunulması, gönderilerin takibi ve teslimatın belgelenmesi,</li>
          <li>Kurumsal müşterilerin portal üzerinden kimliğinin doğrulanması ve gönderi kayıtlarının gösterilmesi,</li>
          <li>Taşımacılık, ticaret ve vergi mevzuatından doğan yükümlülüklerin yerine getirilmesi,</li>
          <li>Sitenin güvenli ve sorunsuz çalışmasının sağlanması ve geliştirilmesi.</li>
        </ul>
      </LegalSection>

      <LegalSection title="4. Toplama Yöntemi ve Hukuki Sebepler">
        <p>Kişisel verileriniz; sitedeki formlar, kargo takip sorgusu, kurumsal portal, telefon, WhatsApp ve e-posta yoluyla elektronik ortamda toplanır.</p>
        <p>Bu veriler KVKK'nın 5. maddesinde yer alan; bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili olması, veri sorumlusunun hukuki yükümlülüğünü yerine getirmesi ve ilgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla veri sorumlusunun meşru menfaati hukuki sebeplerine dayanılarak işlenir. Analitik ve pazarlama amaçlı tıklama ölçümü ise yalnızca çerez tercihlerinden verdiğiniz açık rızaya dayanır; rızanızı dilediğiniz zaman geri alabilirsiniz.</p>
      </LegalSection>

      <LegalSection title="5. Kişisel Verilerin Aktarılması">
        <p>Kişisel verileriniz, yukarıdaki amaçlarla sınırlı olarak; taşıma hizmetinin yürütülmesinde görev alan şubelerimize ve iş ortaklarımıza, gönderi kayıtlarının tutulduğu lojistik yazılımı sağlayıcımıza, sitenin barındırma ve altyapı hizmeti sağlayıcılarına ve kanunen yetkili kamu kurum ve kuruluşlarına aktarılabilir. Altyapı sağlayıcılarının sunucuları yurt dışında bulunabilir; bu durumda aktarım KVKK'nın 9. maddesine uygun şekilde yapılır.</p>
      </LegalSection>

      <LegalSection title="6. Saklama Süresi">
        <p>Kişisel verileriniz, işleme amacının gerektirdiği süre ve ilgili mevzuatta öngörülen saklama süreleri boyunca tutulur; bu sürelerin sonunda silinir, yok edilir veya anonim hâle getirilir.</p>
      </LegalSection>

      <LegalSection title="7. KVKK Madde 11 Kapsamındaki Haklarınız">
        <p>İlgili kişi olarak veri sorumlusuna başvurarak:</p>
        <ul>
          <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
          <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
          <li>İşlenme amacını ve verilerin amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
          <li>Yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri bilme,</li>
          <li>Eksik veya yanlış işlenmiş olması hâlinde verilerin düzeltilmesini isteme,</li>
          <li>KVKK'nın 7. maddesinde öngörülen şartlar çerçevesinde verilerin silinmesini veya yok edilmesini isteme,</li>
          <li>Düzeltme, silme ve yok etme işlemlerinin, verilerin aktarıldığı üçüncü kişilere bildirilmesini isteme,</li>
          <li>İşlenen verilerin münhasıran otomatik sistemler vasıtasıyla analiz edilmesi suretiyle aleyhinize bir sonucun ortaya çıkmasına itiraz etme,</li>
          <li>Verilerin kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme</li>
        </ul>
        <p>haklarına sahipsiniz.</p>
      </LegalSection>

      <LegalSection title="8. Başvuru Kanalı">
        <p>Haklarınıza ilişkin taleplerinizi, kimliğinizi doğrulayan bilgilerle birlikte:</p>
        <ul>
          <li>yazılı olarak <strong>{COMPANY.address}</strong> adresine, “{COMPANY.title}” dikkatine,</li>
          <li>e-posta ile <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> adresine</li>
        </ul>
        <p>iletebilirsiniz. Başvurunuz, talebin niteliğine göre en kısa sürede ve en geç otuz gün içinde sonuçlandırılır.</p>
      </LegalSection>
    </LegalPage>
  );
}
