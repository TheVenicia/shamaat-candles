import { useEffect, useState } from 'react';
import CinematicCandle from '../components/CinematicCandle';
import HeroSmoke from '../components/HeroSmoke';
import CandleArt from '../components/CandleArt';
import Photo from '../components/Photo';
import ProductCard from '../components/ProductCard';
import Reveal from '../components/Reveal';
import { Icon } from '../components/Icons';
import { useTheme } from '../lib/theme';
import { useStore } from '../lib/store';

export default function Home() {
  const { theme, reducedMotion } = useTheme();
  const { settings, categories, products } = useStore();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const lit = theme === 'dark';
  // smoke begins once the flame has formed
  const [smoke, setSmoke] = useState(false);
  useEffect(() => {
    if (!lit || reducedMotion) { setSmoke(false); return; }
    const id = setTimeout(() => setSmoke(true), 1100);
    return () => clearTimeout(id);
  }, [lit, reducedMotion]);

  return (
    <>
      <section className={`hero ${lit ? 'is-lit' : ''}`} aria-labelledby="hero-title">
        <div className="hero-ambient" aria-hidden="true" />
        <HeroSmoke active={smoke} />
        <div className="hero-in container">
          <div className="hero-copy">
            <p className="eyebrow">مجموعة الشتاء · مصبوبة يدويًا في الأردن</p>
            <h1 id="hero-title">{settings.heroTitle}</h1>
            <p className="hero-sub">{settings.heroSubtitle}</p>
            <div className="hero-cta">
              <a href="#shop" className="btn btn-primary btn-lg">{settings.heroCta} <Icon name="arrow" size={18} /></a>
              <a href="#categories-section" className="btn btn-ghost btn-lg">اكتشفي المجموعات</a>
            </div>
            <p className="hero-hint" aria-live="polite">
              {lit ? 'الشمعة مشتعلة الآن — بدّلي إلى الوضع النهاري لإطفائها.' : 'جرّبي الوضع الليلي من أعلى الصفحة لإشعال الشمعة.'}
            </p>
          </div>
          <div className="hero-visual">
            <CinematicCandle lit={lit} reducedMotion={reducedMotion} label="شمعة شمعات في جرة زجاجية على صينية رخامية" />
          </div>
        </div>
      </section>

      <section id="categories-section" className="section container" aria-labelledby="cat-title">
        <Reveal className="sec-head">
          <h2 id="cat-title">تسوّق حسب التصنيف</h2>
          <p>ستة عوالم من الدفء، اختاري ما يشبه مساحتكِ.</p>
        </Reveal>
        <div className="cats">
          {categories.map((c, i) => (
            <Reveal key={c.id} delay={i * 50}>
              <a href={`#category-${c.id}`} className="cat" data-testid="category-card">
                <div className="cat-media">{c.photo ? <Photo k={c.photo} alt={c.name} /> : <CandleArt art={c.art} title={c.name} />}</div>
                <div className="cat-body">
                  <h3>{c.name}</h3>
                  <p>{c.tagline}</p>
                  <span className="cat-go" aria-hidden="true"><Icon name="arrow" size={16} /></span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="section container" aria-labelledby="feat-title">
        <Reveal className="sec-head">
          <h2 id="feat-title">منتجاتنا المميزة</h2>
          <p>روائح مختارة بعناية لكل لحظة من يومك.</p>
        </Reveal>
        <div className="grid-products">
          {featured.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
        <div className="center mt"><a href="#shop" className="btn btn-ghost">عرض جميع المنتجات <Icon name="arrow" size={16} /></a></div>
      </section>

      <section className="story container section" aria-labelledby="story-title">
        <Reveal className="story-card">
          <div className="story-media"><Photo k="story" alt="شمعة شمعات بجانب صندوق هدية وزهور" /></div>
          <div className="story-copy">
            <p className="eyebrow">قصتنا</p>
            <h2 id="story-title">الشمعة لحظة، لا مجرد ضوء</h2>
            <p>في شمعات نؤمن أن الشمعة تجربة حسّية كاملة: رائحة تهدّئ، وضوء دافئ يجمع العائلة، وتصميم يزيّن المكان حتى وهي مطفأة. نختار شمعًا طبيعيًا وفتائل قطنية خالية من الرصاص، ونصبّ كل دفعة بكميات صغيرة.</p>
            <a href="#about" className="btn btn-ghost">تعرّفي علينا <Icon name="arrow" size={16} /></a>
          </div>
          <ul className="promise">
            {[
              { i: 'leaf', t: 'شمع طبيعي', s: 'صويا، جوز هند وشمع عسل' },
              { i: 'star', t: 'زيوت عطرية فاخرة', s: 'خالية من الفثالات' },
              { i: 'gift', t: 'تغليف هدايا', s: 'صندوق وبطاقة بخط اليد' },
              { i: 'truck', t: 'توصيل داخل الأردن', s: 'إلى جميع المحافظات' },
            ].map((x) => (
              <li key={x.t}><Icon name={x.i as 'leaf'} size={22} /><div><strong>{x.t}</strong><small>{x.s}</small></div></li>
            ))}
          </ul>
        </Reveal>
      </section>

      <section className="section container" aria-labelledby="care-title">
        <Reveal className="sec-head">
          <h2 id="care-title">طقوس العناية بشمعتك</h2>
          <p>ثلاث عادات بسيطة تضاعف عمر الشمعة وجمال احتراقها.</p>
        </Reveal>
        <ol className="care">
          {[
            { t: 'الإشعال الأول', s: 'اتركها مشتعلة حتى يذوب سطحها بالكامل (ساعتان تقريبًا) لتجنّب التجويف.' },
            { t: 'قص الفتيل', s: 'قصّ الفتيل إلى 5 ملم قبل كل إشعال للحصول على لهب هادئ بلا دخان.' },
            { t: 'الإطفاء الصحيح', s: 'استخدم المطفأة بدل النفخ؛ تحافظ على الرائحة وتمنع تطاير الشمع.' },
          ].map((x, i) => (
            <Reveal as="li" key={x.t} delay={i * 80}><span className="care-n">{i + 1}</span><div><h3>{x.t}</h3><p>{x.s}</p></div></Reveal>
          ))}
        </ol>
      </section>
    </>
  );
}
