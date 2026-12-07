import { Logo } from './Header';
import { Icon } from './Icons';
import { useStore } from '../lib/store';

export default function Footer() {
  const { categories } = useStore();
  return (
    <footer className="ftr">
      <div className="perks container">
        {[
          { i: 'truck', t: 'توصيل لكل المحافظات', s: 'رسوم حسب المحافظة' },
          { i: 'shield', t: 'الدفع عند الاستلام', s: 'ادفع نقدًا عند وصول طلبك' },
          { i: 'gift', t: 'تغليف فاخر', s: 'مثالي للهدايا والمناسبات' },
          { i: 'leaf', t: 'مكونات طبيعية', s: 'شمع صويا وعسل وجوز هند' },
        ].map((x) => (
          <div key={x.t} className="perk">
            <Icon name={x.i as 'truck'} size={26} />
            <div><strong>{x.t}</strong><small>{x.s}</small></div>
          </div>
        ))}
      </div>
      <div className="ftr-main container">
        <div className="ftr-brand">
          <Logo />
          <p>بوتيك أردني للشموع الفاخرة؛ نصبّ كل شمعة بعناية لتمنح بيتك دفئًا وهدوءًا.</p>
          <div className="social">
            <a href="#contact" aria-label="إنستغرام"><Icon name="instagram" size={18} /></a>
            <a href="#contact" aria-label="البريد الإلكتروني"><Icon name="mail" size={18} /></a>
            <a href="#contact" aria-label="الهاتف"><Icon name="phone" size={18} /></a>
          </div>
        </div>
        <div>
          <h3>روابط سريعة</h3>
          <a href="#home">الرئيسية</a><a href="#shop">جميع المنتجات</a><a href="#offers">العروض</a><a href="#gifts">مجموعات الهدايا</a>
        </div>
        <div>
          <h3>التصنيفات</h3>
          {categories.slice(0, 5).map((c) => <a key={c.id} href={`#category-${c.id}`}>{c.name}</a>)}
        </div>
        <div>
          <h3>خدمة العملاء</h3>
          <a href="#about">من نحن</a><a href="#contact">تواصل معنا</a><a href="#contact">سياسة الاستبدال والإرجاع</a><a href="#account">حسابي</a>
        </div>
      </div>
      <div className="ftr-bottom container">
        <span>© {new Date().getFullYear()} شمعات. جميع الحقوق محفوظة.</span>
        <span className="muted">نسخة تجريبية — الأسعار والمنتجات للعرض فقط</span>
      </div>
    </footer>
  );
}
