import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ArrowLeft, Menu, X, Music2, Users, CalendarDays, Heart, Star, MapPin, Phone, Mail, CheckCircle2 } from 'lucide-react';
import './style.css';
import hiphop from './assets/hiphop.webp';
import modern from './assets/modern.webp';
import ballroom from './assets/ballroom.webp';
import street from './assets/street.webp';
import latin from './assets/latin.webp';
import logo from './assets/logo.webp';
import reviewPhoto from './assets/review.webp';

const directions = [
  { name: 'Хип-хоп', price: 700, desc: 'Энергичные связки, импровизация и чувство ритма.', image: hiphop },
  { name: 'Современная хореография', price: 800, desc: 'Пластика, эмоции и создание танцевальных постановок.', image: modern },
  { name: 'Бальные танцы', price: 900, desc: 'Парная техника, вальс и латиноамериканская программа.', image: ballroom },
  { name: 'Стрит-дэнс', price: 750, desc: 'Уличные стили, баттлы и свобода самовыражения.', image: street },
];
const reviews = [
  { name: 'Анна', text: 'Очень нравится атмосфера! Педагоги внимательные, занятия проходят легко и интересно.' },
  { name: 'Мария', text: 'Пришла с нуля и уже чувствую уверенность на танцполе. Спасибо команде школы!' },
  { name: 'Дмитрий', text: 'Удобное расписание, сильные преподаватели и отличная энергия на каждом занятии.' },
];

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RitmZhizniDB', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('trialBookings')) db.createObjectStore('trialBookings', { keyPath: 'id', autoIncrement: true });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function saveBooking(booking) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('trialBookings', 'readwrite');
    tx.objectStore('trialBookings').add({ ...booking, createdAt: new Date().toISOString() });
    tx.oncomplete = () => { db.close(); resolve(true); };
    tx.onerror = () => { db.close(); reject(tx.error); };
  });
}

function App() {
  const [page, setPage] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [review, setReview] = useState(0);
  const [direction, setDirection] = useState('Хип-хоп');
  const [count, setCount] = useState(8);
  const [level, setLevel] = useState('Базовый');
  const [calculated, setCalculated] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', direction: '', consent: false });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState('');
  const [dbError, setDbError] = useState('');

  const unitPrice = useMemo(() => {
    const base = directions.find(item => item.name === direction)?.price || 700;
    return level === 'Начальный' ? base : level === 'Базовый' ? Math.round(base * 1.5) : base * 2;
  }, [direction, level]);
  const total = calculated ? unitPrice * Number(count) : 0;

  const navigate = (next) => { setPage(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const updateForm = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const maskPhone = (value) => {
    const digits = value.replace(/\D/g, '').replace(/^8/, '7').replace(/^7/, '');
    const d = digits.slice(0, 10);
    let result = '+7';
    if (d.length) result += '(' + d.slice(0, 3);
    if (d.length >= 3) result += ')';
    if (d.length > 3) result += '-' + d.slice(3, 6);
    if (d.length > 6) result += '-' + d.slice(6, 8);
    if (d.length > 8) result += '-' + d.slice(8, 10);
    return result;
  };
  const validate = () => {
    const next = {};
    if (!/^[А-Яа-яЁё]+(?:[ -][А-Яа-яЁё]+){1,4}$/.test(form.fullName.trim())) next.fullName = 'Введите ФИО кириллицей (фамилия, имя и отчество).';
    if (!/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/.test(form.phone)) next.phone = 'Формат телефона: +7(XXX)-XXX-XX-XX.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Введите корректный адрес электронной почты.';
    if (!form.direction) next.direction = 'Выберите направление.';
    if (!form.consent) next.consent = 'Необходимо согласиться с политикой школы.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  const submit = async (event) => {
    event.preventDefault(); setSuccess(''); setDbError('');
    if (!validate()) return;
    try {
      await saveBooking({ fullName: form.fullName.trim(), phone: form.phone, email: form.email.trim(), direction: form.direction });
      setSuccess('Заявка успешно сохранена! Мы свяжемся с вами.');
      setForm({ fullName: '', phone: '', email: '', direction: '', consent: false }); setErrors({});
    } catch (error) {
      setDbError('Не удалось сохранить заявку в браузере. Проверьте, что IndexedDB доступна.');
    }
  };

  useEffect(() => { if (page === 'booking') setSuccess(''); }, [page]);

  return <>
    <header className="header">
      <button className="brand" onClick={() => navigate('home')} aria-label="На главную"><img src={logo} alt="" /><span>Ритм<br/>жизни</span></button>
      <nav className={mobileMenu ? 'nav nav-open' : 'nav'}>
        <button className={page === 'home' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('home')}>Главная</button>
        <button className={page === 'directions' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('directions')}>Направления</button>
        <button className={page === 'booking' ? 'nav-link active' : 'nav-link'} onClick={() => navigate('booking')}>Запись</button>
      </nav>
      <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Открыть меню">{mobileMenu ? <X/> : <Menu/>}</button>
    </header>

    {page === 'home' && <main className="page home-page">
      <section className="hero"><div className="hero-copy"><span className="eyebrow">ШКОЛА ТАНЦЕВ</span><h1>Танцуй — и жизнь заиграет новыми красками</h1><p>Открой своё движение, найди свой ритм и получай удовольствие от каждого занятия.</p><button className="btn" onClick={() => navigate('booking')}>Записаться на пробное занятие <ArrowRight size={18}/></button></div><div className="hero-art"><div className="art-circle"><Music2 size={76}/><span>ТВОЙ РИТМ<br/>ТВОЯ ИСТОРИЯ</span></div><div className="art-note note-one">♪</div><div className="art-note note-two">♫</div></div></section>
      <section className="section"><div className="section-heading"><span className="eyebrow">ПОЧЕМУ МЫ</span><h2>Преимущества школы</h2></div><div className="benefits"><article className="benefit"><span className="benefit-icon"><Star/></span><h3>Опытные инструкторы</h3><p>Мастера своего дела, которые постоянно повышают квалификацию и помогают освоить разные стили.</p></article><article className="benefit"><span className="benefit-icon"><CalendarDays/></span><h3>Гибкий график</h3><p>Удобное расписание и обучающая онлайн-платформа с видеоуроками для самостоятельной практики.</p></article><article className="benefit"><span className="benefit-icon"><Heart/></span><h3>Дружелюбная атмосфера</h3><p>Единомышленники, поддержка и радость от танца на каждом занятии.</p></article></div></section>
      <section className="review-section"><div className="review-photo"><img src={reviewPhoto} alt="Танцевальная пара"/></div><div className="review-content"><span className="eyebrow">ОТЗЫВЫ УЧЕНИКОВ</span><h2>Нас вдохновляют ваши успехи</h2><p className="review-text">«{reviews[review].text}»</p><strong className="review-name">{reviews[review].name}</strong><div className="slider-controls"><button onClick={() => setReview((review + reviews.length - 1) % reviews.length)} aria-label="Предыдущий отзыв"><ArrowLeft/></button><div className="dots">{reviews.map((item, i) => <button key={item.name} className={i === review ? 'dot selected' : 'dot'} onClick={() => setReview(i)} aria-label={`Отзыв ${i + 1}`}/>)}</div><button onClick={() => setReview((review + 1) % reviews.length)} aria-label="Следующий отзыв"><ArrowRight/></button></div></div></section>
      <section className="cta-strip"><div><span className="eyebrow">ВЫБЕРИ СВОЙ СТИЛЬ</span><h2>Найди направление по душе</h2></div><button className="btn btn-light" onClick={() => navigate('directions')}>Перейти к направлениям <ArrowRight size={18}/></button></section>
    </main>}

    {page === 'directions' && <main className="page"><section className="page-intro"><span className="eyebrow">ДВИЖЕНИЕ — ЭТО ЖИЗНЬ</span><h1>Популярные направления</h1><p>Выбирай стиль, пробуй новое и развивайся в комфортном темпе.</p></section><section className="direction-grid">{directions.map((item, i) => <article className="direction-card" key={item.name}><div className="direction-image"><img src={item.image} alt={item.name}/><span className="direction-number">0{i + 1}</span></div><div className="direction-info"><div className="direction-title"><h2>{item.name}</h2><strong>от {item.price} ₽</strong></div><p>{item.desc}</p><button className="text-link" onClick={() => { updateForm('direction', item.name); navigate('booking'); }}>Записаться <ArrowRight size={16}/></button></div></article>)}</section>
      <section className="calculator"><div className="calculator-heading"><span className="eyebrow">ПЛАНИРУЙ СВОИ ЗАНЯТИЯ</span><h2>Калькулятор абонемента на месяц</h2><p>Выбери параметры — мы рассчитаем примерную стоимость.</p></div><div className="calculator-box"><label>Направление<select value={direction} onChange={e => { setDirection(e.target.value); setCalculated(false); }}>{directions.map(d => <option key={d.name}>{d.name}</option>)}</select></label><label>Количество занятий<select value={count} onChange={e => { setCount(e.target.value); setCalculated(false); }}>{Array.from({length: 9}, (_, i) => i + 4).map(n => <option key={n} value={n}>{n}</option>)}</select></label><label>Уровень подготовки<select value={level} onChange={e => { setLevel(e.target.value); setCalculated(false); }}><option>Начальный</option><option>Базовый</option><option>Продвинутый</option></select></label><button className="btn calculate-btn" onClick={() => setCalculated(true)}>Рассчитать стоимость</button><div className="total"><span>Итого за месяц</span><strong>{total.toLocaleString('ru-RU')} ₽</strong></div><small>Стоимость ориентировочная и уточняется у менеджера школы.</small></div></section><div className="center-action"><button className="btn" onClick={() => navigate('booking')}>Записаться на пробное занятие <ArrowRight size={18}/></button></div></main>}

    {page === 'booking' && <main className="page booking-page"><section className="page-intro"><span className="eyebrow">СДЕЛАЙ ПЕРВЫЙ ШАГ</span><h1>Запись на пробное занятие</h1><p>Оставь контакты, и мы поможем выбрать удобное занятие.</p></section><form className="booking-form" onSubmit={submit} noValidate>
      <div className="form-field"><label htmlFor="fullName">ФИО</label><input id="fullName" value={form.fullName} onChange={e => updateForm('fullName', e.target.value)} placeholder="Иванова Анна Сергеевна" aria-invalid={!!errors.fullName}/>{errors.fullName && <span className="field-error">{errors.fullName}</span>}</div>
      <div className="form-field"><label htmlFor="phone">Телефон</label><input id="phone" inputMode="tel" value={form.phone} onChange={e => updateForm('phone', maskPhone(e.target.value))} placeholder="+7(XXX)-XXX-XX-XX" aria-invalid={!!errors.phone}/>{errors.phone && <span className="field-error">{errors.phone}</span>}</div>
      <div className="form-field"><label htmlFor="email">Email</label><input id="email" type="email" value={form.email} onChange={e => updateForm('email', e.target.value)} placeholder="example@mail.ru" aria-invalid={!!errors.email}/>{errors.email && <span className="field-error">{errors.email}</span>}</div>
      <div className="form-field"><label htmlFor="lesson">Выбор направления</label><select id="lesson" value={form.direction} onChange={e => updateForm('direction', e.target.value)} aria-invalid={!!errors.direction}><option value="">Выберите направление</option>{directions.map(d => <option key={d.name}>{d.name}</option>)}</select>{errors.direction && <span className="field-error">{errors.direction}</span>}</div>
      <label className="consent"><input type="checkbox" checked={form.consent} onChange={e => updateForm('consent', e.target.checked)}/><span>Согласен с политикой школы</span></label>{errors.consent && <span className="field-error consent-error">{errors.consent}</span>}
      <div className="validation-box"><strong>Проверка формы</strong><span>{Object.keys(errors).length ? `Ошибок: ${Object.keys(errors).length}. Исправьте отмеченные поля.` : 'Заполните все поля, чтобы отправить заявку.'}</span></div>
      <button className="btn submit-btn" type="submit">Записаться <ArrowRight size={18}/></button>
      {success && <div className="success-message"><CheckCircle2/>{success}</div>}{dbError && <div className="field-error">{dbError}</div>}
    </form></main>}

    <footer className="footer"><div className="footer-brand"><img src={logo} alt=""/><strong>Ритм жизни</strong></div><div className="footer-contact"><span><MapPin size={16}/> ул. Танцевальная, 5</span><a href="tel:+79995554433"><Phone size={16}/> +7(999)-555-44-33</a><a href="mailto:info@ritm.ru"><Mail size={16}/> info@ritm.ru</a></div><span className="copyright">© 2026 Школа танцев «Ритм жизни»</span></footer>
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
