import { useStore } from '../lib/store';
import { Icon } from '../components/Icons';
import Photo from '../components/Photo';
import { backend } from '../lib/backend';

export function About() {
  return (
    <section className="section container page narrow-lg">
      <nav className="crumbs" aria-label="مسار التنقل"><a href="#home">الرئيسية</a><span>/</span><span aria-current="page">من نحن</span></nav>
      <h1 className="page-title">من نحن</h1>
      <div className="about-media"><Photo k="story" alt="شمعة شمعات مع صندوق هدية" eager /></div>
      <div className="prose">
        <p>شمعات بوتيك أردني صغير يؤمن أن الضوء الدافئ يغيّر مزاج المكان. نصبّ شموعنا يدويًا بكميات صغيرة من شمع الصويا وجوز الهند وشمع العسل، مع فتائل قطنية وزيوت عطرية مختارة بعناية.</p>
        <p>نحرص على أن تكون كل شمعة قطعة ديكور جميلة حتى وهي مطفأة، وأن تحترق بلهب هادئ ونظيف حين تشعلها.</p>
        <p className="muted small">ملاحظة: هذا نص تعريفي تجريبي يمكن تعديله ليعكس قصة المتجر الحقيقية.</p>
      </div>
    </section>
  );
}

export function Contact() {
  const { settings } = useStore();
  return (
    <section className="section container page narrow-lg">
      <nav className="crumbs" aria-label="مسار التنقل"><a href="#home">الرئيسية</a><span>/</span><span aria-current="page">تواصل معنا</span></nav>
      <h1 className="page-title">تواصل معنا</h1>
      <div className="contact-grid">
        <div className="card">
          <h2><Icon name="phone" size={20} /> واتساب / هاتف</h2>
          {settings.whatsapp ? <p dir="ltr" className="ltr-num">{settings.whatsapp}</p> : <p className="muted">لم يُضف رقم التواصل بعد — يضيفه المسؤول من لوحة الإدارة ← إعدادات المتجر.</p>}
        </div>
        <div className="card">
          <h2><Icon name="pin" size={20} /> التوصيل</h2>
          <p>نوصل إلى جميع محافظات المملكة الأردنية الهاشمية، والدفع نقدًا عند الاستلام.</p>
        </div>
        <div className="card">
          <h2><Icon name="box" size={20} /> الاستبدال والإرجاع</h2>
          <p className="muted">تُضاف سياسة الاستبدال والإرجاع المعتمدة للمتجر هنا قبل الإطلاق.</p>
        </div>
      </div>
    </section>
  );
}

export function Account() {
  return (
    <section className="section container page narrow">
      <h1 className="page-title">حسابي</h1>
      <div className="card">
        <p>حسابات العملاء غير مفعّلة في هذه النسخة؛ يمكنك الطلب مباشرة دون تسجيل، وتُحفظ السلة والمفضلة على جهازك.</p>
        <div className="row-gap">
          <a className="btn btn-primary" href="#wishlist"><Icon name="heart" size={16} /> المفضلة</a>
          <a className="btn btn-ghost" href="#admin"><Icon name="settings" size={16} /> دخول المسؤول</a>
        </div>
        {backend.mode === 'demo' && <p className="demo-note"><Icon name="info" size={16} /> لوحة الإدارة تعمل حاليًا في وضع تجريبي.</p>}
      </div>
    </section>
  );
}
