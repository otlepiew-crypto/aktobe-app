import { useState, useEffect, useRef } from "react";
import { db } from "./db";

const USER_KEY = "aktobe_user_v4";

const defaultData = {
  posts: [
    { id: 1, author: "Актобе Бот 🤖", avatar: "А", time: "Сегодня 07:00", text: "Доброе утро, Актобе! ☀️ Сегодня ожидается +34°C, самый жаркий день недели. Берите воду с собой и старайтесь не выходить на улицу с 13 до 16 часов. Держитесь, горожане! 💧", likes: 31, likedBy: [], comments: [], category: "Новости", verified: true, image: null },
    { id: 2, author: "Актобе Бот 🤖", avatar: "А", time: "Сегодня 07:15", text: "🚗 Утренние пробки: на улице Абая у ТЦ Атриум — затор из-за ремонта. Объезжайте через Братьев Жубановых. На Маресьева движение свободное. Выезжайте пораньше!", likes: 18, likedBy: [], comments: [{ text: "Спасибо, как раз туда еду", author: "Даурен" }], category: "Новости", verified: true, image: null },
    { id: 3, author: "Даурен", avatar: "Д", time: "15 мин назад", text: "Кто знает хорошего стоматолога в районе Жилгородок? Желательно недорого 🦷", likes: 4, likedBy: [], comments: [{ text: "Попробуй на Маресьева, там нормальные цены", author: "Серик" }], category: "Вопросы", image: null },
    { id: 4, author: "Жанар", avatar: "Ж", time: "1 час назад", text: "Открылась новая пекарня на Маресьева 74. Самсы просто 🔥 рекомендую!", likes: 28, likedBy: [], comments: [{ text: "Уже попробовала, согласна!", author: "Айгерим" }], category: "Места", image: null },
  ],
  ads: [
    { id: 1, title: "Продам велосипед", price: "35 000 ₸", category: "Вещи", author: "Серик", avatar: "С", desc: "Горный велосипед, почти новый, пользовался 2 месяца. Причина продажи — переезд.", image: null, pinned: false, verified: false },
    { id: 2, title: "Ремонт телефонов", price: "от 2 000 ₸", category: "Услуги", author: "Мастер Азамат", avatar: "М", desc: "Профессиональный ремонт смартфонов любых марок. Гарантия 30 дней.", image: null, pinned: true, verified: true },
    { id: 3, title: "Сдаётся 1-комн. квартира", price: "80 000 ₸/мес", category: "Недвижимость", author: "Гульнара", avatar: "Г", desc: "Чистая, уютная квартира в центре. Всё есть. Без посредников.", image: null, pinned: false, verified: false },
  ],
  events: [
    { id: 1, title: "Футбол в Парке Победы", date: "Сб, 21 июня", time: "18:00", author: "Рустам", avatar: "Р", desc: "Собираем команду для дружеского матча. Нужны ещё 4 человека.", joined: 7, max: 11 },
    { id: 2, title: "Поход на Шалкар", date: "Вс, 22 июня", time: "08:00", author: "Алия", avatar: "А", desc: "Однодневная поездка на озеро Шалкар. Едем на 3 машинах.", joined: 12, max: 15 },
    { id: 3, title: "Настольные игры", date: "Пт, 20 июня", time: "19:00", author: "Нурлан", avatar: "Н", desc: "Мафия и Колонизаторы в кафе Ностальгия. Приходи!", joined: 5, max: 8 },
  ],
  notifications: [],
};

const CAT_COLORS = { "Вещи": "#3B82F6", "Услуги": "#8B5CF6", "Недвижимость": "#F59E0B", "Авто": "#10B981", "Работа": "#EF4444" };
const FEED_CATS = ["Все", "Новости", "Вопросы", "Места", "Разное"];

const AI_TOPICS = [
  { key: "погода", label: "🌤 Погода", prompt: "Напиши короткий утренний пост о погоде в Актобе сегодня. Июнь, жарко около 32-36°C. Дай практичный совет жителям. Стиль — дружелюбный городской бот, без официоза. 2-3 предложения с эмодзи. Только сам текст поста, без вступлений." },
  { key: "пробки", label: "🚗 Пробки", prompt: "Напиши утренний пост о дорожной ситуации в Актобе. Упомяни реальные улицы: Абая, Маресьева, Братьев Жубановых, Санкибай батыра. Дай совет когда лучше выехать. 2-3 предложения с эмодзи. Только сам текст поста." },
  { key: "ремонт", label: "🚧 Ремонты дорог", prompt: "Напиши пост об актуальных ремонтах дорог в Актобе. Придумай 1-2 конкретных участка улиц которые перекрыты и предложи объезд. 2-3 предложения с эмодзи. Только сам текст поста." },
  { key: "жара", label: "🌡 Советы в жару", prompt: "Напиши летний пост-совет для жителей Актобе в жаркий день. Упомяни где охладиться, где купить мороженое или квас, что взять с собой. Легкий дружелюбный тон. 2-3 предложения с эмодзи. Только сам текст поста." },
  { key: "выходные", label: "🎉 Идеи на выходные", prompt: "Напиши пятничный пост для жителей Актобе — что можно сделать на выходных. Упомяни парки, набережную, Шалкар, местные кафе. 2-3 предложения с эмодзи. Только сам текст поста." },
  { key: "новости", label: "📰 Новость города", prompt: "Придумай короткую позитивную городскую новость для Актобе — открытие чего-то, благоустройство, городское событие. Реалистично, но выдуманно. 2-3 предложения с эмодзи. Только сам текст поста." },
];

const toBase64 = f => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });

function Avatar({ letter, size = 38 }) {
  const cols = ["#E8613C","#3B82F6","#8B5CF6","#10B981","#F59E0B","#EF4444","#06B6D4"];
  return <div style={{ width: size, height: size, borderRadius: "50%", background: cols[letter.charCodeAt(0) % cols.length], display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, color: "#fff", fontSize: size * 0.42, flexShrink: 0 }}>{letter}</div>;
}

function Onboarding({ onDone }) {
  const [name, setName] = useState(""); const [phone, setPhone] = useState(""); const [bio, setBio] = useState(""); const [step, setStep] = useState(1);
  const inp = { width: "100%", border: "1.5px solid #e5e5e5", borderRadius: 12, padding: "12px 14px", fontSize: 15, outline: "none", boxSizing: "border-box", marginBottom: 12 };
  return (
    <div style={{ fontFamily: "'Inter',-apple-system,sans-serif", background: "#fff", minHeight: "100vh", maxWidth: 480, margin: "0 auto", display: "flex", flexDirection: "column" }}>
      <div style={{ background: "linear-gradient(135deg,#E8613C,#ff8c69)", padding: "52px 24px 40px" }}>
        <div style={{ fontSize: 34, fontWeight: 900, color: "#fff", letterSpacing: -1 }}>Актобе <span style={{ opacity: 0.6 }}>•</span></div>
        <div style={{ fontSize: 15, color: "rgba(255,255,255,0.85)", marginTop: 6 }}>Городская социальная сеть</div>
      </div>
      <div style={{ flex: 1, padding: 24 }}>
        {step === 1 && (<>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#111", marginBottom: 6 }}>Добро пожаловать 👋</div>
          <div style={{ fontSize: 14, color: "#888", marginBottom: 28 }}>Создай профиль и присоединяйся к жителям города</div>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Твоё имя *</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Например: Олжас" style={inp} />
          <label style={{ fontSize: 13, fontWeight: 600, color: "#555", display: "block", marginBottom: 6 }}>Номер телефона</label>
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="+7 700 000 00 00" style={inp} />
          <button onClick={() => name.trim() && setStep(2)} style={{ width: "100%", background: name.trim() ? "#E8613C" : "#f0f0f0", color: name.trim() ? "#fff" : "#bbb", border: "none", borderRadius: 14, padding: 15, fontWeight: 700, fontSize: 16, cursor: name.trim() ? "pointer" : "default", marginTop: 8 }}>Далее →</button>
        </>)}
        {step === 2 && (<>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#111", marginBottom: 6 }}>Расскажи о себе</div>
          <div style={{ fontSize: 14, color: "#888", marginBottom: 28 }}>Необязательно, но помогает найти общее с соседями</div>
          <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Например: Люблю футбол, ищу попутчиков на Шалкар" style={{ ...inp, height: 100, resize: "none" }} />
          <button onClick={() => onDone({ name: name.trim(), phone, bio, avatar: name.trim()[0].toUpperCase(), joinedAt: new Date().toLocaleDateString("ru-RU") })} style={{ width: "100%", background: "#E8613C", color: "#fff", border: "none", borderRadius: 14, padding: 15, fontWeight: 700, fontSize: 16, cursor: "pointer", marginTop: 8 }}>Войти в Актобе 🏙️</button>
          <button onClick={() => setStep(1)} style={{ width: "100%", background: "none", border: "none", color: "#888", fontSize: 14, marginTop: 12, cursor: "pointer" }}>← Назад</button>
        </>)}
      </div>
    </div>
  );
}

function ProfileScreen({ user, data, onEdit, onLogout }) {
  const myPosts = data.posts.filter(p => p.author === user.name);
  const myAds = data.ads.filter(a => a.author === user.name);
  const myEvents = data.events.filter(e => e.author === user.name);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editBio, setEditBio] = useState(user.bio || "");
  const inp = { width: "100%", border: "1px solid #e5e5e5", borderRadius: 10, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10 };
  return (
    <div style={{ paddingBottom: 80 }}>
      <div style={{ background: "linear-gradient(135deg,#E8613C,#ff8c69)", padding: "28px 20px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 30, fontWeight: 900, color: "#fff", border: "3px solid rgba(255,255,255,0.4)" }}>{user.avatar}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#fff" }}>{user.name}</div>
            {user.phone && <div style={{ fontSize: 13, color: "rgba(255,255,255,0.8)", marginTop: 2 }}>{user.phone}</div>}
            <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 2 }}>в Актобе с {user.joinedAt}</div>
          </div>
          <button onClick={() => setEditing(!editing)} style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: 20, padding: "7px 14px", color: "#fff", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>✏️</button>
        </div>
        {user.bio && !editing && <div style={{ marginTop: 14, fontSize: 14, color: "rgba(255,255,255,0.9)", lineHeight: 1.45 }}>{user.bio}</div>}
      </div>
      {editing && (
        <div style={{ background: "#fff", margin: 16, borderRadius: 16, padding: 16, boxShadow: "0 2px 8px rgba(0,0,0,0.08)" }}>
          <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Редактировать профиль</div>
          <input value={editName} onChange={e => setEditName(e.target.value)} placeholder="Имя" style={inp} />
          <textarea value={editBio} onChange={e => setEditBio(e.target.value)} placeholder="О себе" style={{ ...inp, height: 80, resize: "none" }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { onEdit({ ...user, name: editName.trim() || user.name, bio: editBio, avatar: (editName.trim() || user.name)[0].toUpperCase() }); setEditing(false); }} style={{ flex: 1, background: "#E8613C", color: "#fff", border: "none", borderRadius: 10, padding: 11, fontWeight: 700, cursor: "pointer" }}>Сохранить</button>
            <button onClick={() => setEditing(false)} style={{ flex: 1, background: "#f0f0f0", color: "#555", border: "none", borderRadius: 10, padding: 11, fontWeight: 600, cursor: "pointer" }}>Отмена</button>
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, padding: "16px 16px 0" }}>
        {[["Постов", myPosts.length], ["Объявлений", myAds.length], ["Событий", myEvents.length]].map(([label, val]) => (
          <div key={label} style={{ flex: 1, background: "#fff", borderRadius: 14, padding: "14px 8px", textAlign: "center", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: "#E8613C" }}>{val}</div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>
      {myPosts.length > 0 && (
        <div style={{ padding: "16px 16px 0" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111", marginBottom: 10 }}>Мои посты</div>
          {myPosts.map(p => (
            <div key={p.id} style={{ background: "#fff", borderRadius: 12, padding: 12, marginBottom: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ fontSize: 14, color: "#222", lineHeight: 1.4 }}>{p.text}</div>
              <div style={{ fontSize: 12, color: "#aaa", marginTop: 6 }}>❤️ {p.likes} · 💬 {p.comments.length}</div>
            </div>
          ))}
        </div>
      )}
      {myAds.length > 0 && (
        <div style={{ padding: "16px 16px 0" }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#111", marginBottom: 10 }}>Мои объявления</div>
          {myAds.map(a => (
            <div key={a.id} style={{ background: "#fff", borderRadius: 12, padding: 12, marginBottom: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><div style={{ fontSize: 14, fontWeight: 700 }}>{a.title}</div><div style={{ fontSize: 13, color: "#E8613C", fontWeight: 600 }}>{a.price}</div></div>
              {a.pinned && <span style={{ background: "#F59E0B", color: "#fff", fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 10 }}>📌 Топ</span>}
            </div>
          ))}
        </div>
      )}
      <div style={{ padding: "20px 16px 0" }}>
        <button onClick={onLogout} style={{ width: "100%", background: "#fff", border: "1.5px solid #f0f0f0", borderRadius: 14, padding: 13, color: "#EF4444", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>Выйти из профиля</button>
      </div>
    </div>
  );
}

function NotifScreen({ notifs, onClear }) {
  if (!notifs.length) return (
    <div style={{ textAlign: "center", padding: "60px 20px", color: "#aaa" }}>
      <div style={{ fontSize: 40, marginBottom: 12 }}>🔔</div>
      <div style={{ fontSize: 15, fontWeight: 600 }}>Пока тихо</div>
      <div style={{ fontSize: 13, marginTop: 6 }}>Здесь будут лайки и комментарии</div>
    </div>
  );
  return (
    <div style={{ padding: "0 16px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 0 10px" }}>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#111" }}>Уведомления</div>
        <button onClick={onClear} style={{ background: "none", border: "none", color: "#E8613C", fontSize: 13, fontWeight: 600, cursor: "pointer" }}>Очистить</button>
      </div>
      {notifs.slice().reverse().map((n, i) => (
        <div key={i} style={{ background: n.read ? "#fff" : "#fff8f6", borderRadius: 14, padding: "12px 14px", marginBottom: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", borderLeft: n.read ? "none" : "3px solid #E8613C" }}>
          <div style={{ fontSize: 14, color: "#222" }}>{n.text}</div>
          <div style={{ fontSize: 12, color: "#aaa", marginTop: 4 }}>{n.time}</div>
        </div>
      ))}
    </div>
  );
}

function ChatModal({ ad, user, onClose }) {
  const [msgs, setMsgs] = useState([{ from: "system", text: `Чат по объявлению «${ad.title}». Номер телефона скрыт — общайтесь здесь безопасно.` }]);
  const [txt, setTxt] = useState("");
  const bottomRef = useRef();
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);
  const send = () => {
    if (!txt.trim()) return;
    setMsgs(m => [...m, { from: "me", text: txt }]);
    setTxt("");
    setTimeout(() => setMsgs(m => [...m, { from: "them", text: "Привет! Да, ещё актуально. Когда удобно встретиться?" }]), 1200);
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "flex-end" }}>
      <div style={{ background: "#fff", borderRadius: "20px 20px 0 0", width: "100%", maxWidth: 480, margin: "0 auto", height: "75vh", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid #f0f0f0", display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar letter={ad.avatar} size={36} />
          <div style={{ flex: 1 }}><div style={{ fontWeight: 700, fontSize: 14 }}>{ad.author}</div><div style={{ fontSize: 12, color: "#888" }}>{ad.title} · {ad.price}</div></div>
          <button onClick={onClose} style={{ background: "#f0f0f0", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 8 }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.from === "me" ? "flex-end" : m.from === "system" ? "center" : "flex-start" }}>
              {m.from === "system"
                ? <div style={{ background: "#f5f5f5", borderRadius: 10, padding: "7px 12px", fontSize: 12, color: "#888", maxWidth: "88%", textAlign: "center", lineHeight: 1.4 }}>{m.text}</div>
                : <div style={{ background: m.from === "me" ? "#E8613C" : "#f0f0f0", color: m.from === "me" ? "#fff" : "#111", borderRadius: m.from === "me" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "10px 14px", fontSize: 14, maxWidth: "75%" }}>{m.text}</div>
              }
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
        <div style={{ padding: "12px 16px", borderTop: "1px solid #f0f0f0", display: "flex", gap: 8 }}>
          <input value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => e.key === "Enter" && send()} placeholder="Написать сообщение..." style={{ flex: 1, border: "1px solid #e5e5e5", borderRadius: 22, padding: "10px 16px", fontSize: 14, outline: "none" }} />
          <button onClick={send} style={{ background: "#E8613C", color: "#fff", border: "none", borderRadius: "50%", width: 44, height: 44, cursor: "pointer", fontSize: 18, flexShrink: 0 }}>↑</button>
        </div>
      </div>
    </div>
  );
}

function PostCard({ post, user, onLike, onComment }) {
  const [open, setOpen] = useState(false);
  const [txt, setTxt] = useState("");
  const liked = user && (post.likedBy || []).includes(user.name);
  return (
    <div style={{ background: "#fff", borderRadius: 16, marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden" }}>
      <div style={{ padding: "14px 16px 0" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 10 }}>
          <Avatar letter={post.avatar} />
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: "#111" }}>{post.author}</span>
              {post.verified && <span style={{ background: "#E8613C", color: "#fff", fontSize: 9, fontWeight: 800, padding: "2px 6px", borderRadius: 8 }}>✓</span>}
            </div>
            <div style={{ fontSize: 12, color: "#999" }}>{post.time} · {post.category}</div>
          </div>
        </div>
        <p style={{ margin: "0 0 12px", fontSize: 15, color: "#222", lineHeight: 1.55 }}>{post.text}</p>
      </div>
      {post.image && <img src={post.image} style={{ width: "100%", maxHeight: 220, objectFit: "cover" }} />}
      <div style={{ padding: "10px 16px 14px", display: "flex", gap: 16, alignItems: "center" }}>
        <button onClick={() => onLike(post.id)} style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, color: liked ? "#E8613C" : "#ccc", fontWeight: 600, fontSize: 14, padding: 0 }}>
          {liked ? "❤️" : "🤍"} {post.likes}
        </button>
        <button onClick={() => setOpen(!open)} style={{ background: "none", border: "none", cursor: "pointer", color: "#888", fontSize: 14, padding: 0 }}>💬 {post.comments.length}</button>
      </div>
      {open && (
        <div style={{ borderTop: "1px solid #f5f5f5", padding: "10px 16px 14px" }}>
          {post.comments.map((c, i) => (
            <div key={i} style={{ display: "flex", gap: 8, padding: "5px 0" }}>
              <Avatar letter={c.author ? c.author[0].toUpperCase() : "?"} size={24} />
              <div><span style={{ fontSize: 12, fontWeight: 700, color: "#555" }}>{c.author} </span><span style={{ fontSize: 13, color: "#444" }}>{c.text}</span></div>
            </div>
          ))}
          {user && (
            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <Avatar letter={user.avatar} size={28} />
              <input value={txt} onChange={e => setTxt(e.target.value)} onKeyDown={e => { if (e.key === "Enter" && txt.trim()) { onComment(post.id, txt); setTxt(""); }}} placeholder="Комментарий..." style={{ flex: 1, border: "1px solid #e5e5e5", borderRadius: 20, padding: "7px 14px", fontSize: 13, outline: "none" }} />
              <button onClick={() => { if (txt.trim()) { onComment(post.id, txt); setTxt(""); }}} style={{ background: "#E8613C", color: "#fff", border: "none", borderRadius: 20, padding: "7px 14px", cursor: "pointer", fontSize: 13, fontWeight: 600 }}>→</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AdCard({ ad, user, onBoost }) {
  const [chatOpen, setChatOpen] = useState(false);
  const isOwner = user && ad.author === user.name;
  return (
    <>
      <div style={{ background: "#fff", borderRadius: 16, marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)", overflow: "hidden", border: ad.pinned ? "2px solid #F59E0B" : "2px solid transparent" }}>
        {ad.image && <img src={ad.image} style={{ width: "100%", height: 160, objectFit: "cover" }} />}
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              <span style={{ background: CAT_COLORS[ad.category] || "#ccc", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>{ad.category}</span>
              {ad.pinned && <span style={{ background: "#F59E0B", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>📌 Топ</span>}
              {ad.verified && <span style={{ background: "#E8613C", color: "#fff", fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>✓ Верифицирован</span>}
            </div>
            <span style={{ fontWeight: 800, fontSize: 16, color: "#E8613C", flexShrink: 0 }}>{ad.price}</span>
          </div>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#111", marginBottom: 6 }}>{ad.title}</div>
          <div style={{ fontSize: 13, color: "#666", marginBottom: 14, lineHeight: 1.45 }}>{ad.desc}</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar letter={ad.avatar} size={28} />
              <span style={{ fontSize: 13, color: "#888" }}>{ad.author}</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {isOwner && !ad.pinned && <button onClick={() => onBoost(ad)} style={{ background: "#F59E0B", color: "#fff", border: "none", borderRadius: 20, padding: "6px 12px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>📌 В топ</button>}
              {!isOwner && <button onClick={() => setChatOpen(true)} style={{ background: "#E8613C", color: "#fff", border: "none", borderRadius: 20, padding: "6px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>💬 Написать</button>}
            </div>
          </div>
        </div>
      </div>
      {chatOpen && <ChatModal ad={ad} user={user} onClose={() => setChatOpen(false)} />}
    </>
  );
}

function EventCard({ event, onJoin }) {
  const pct = Math.round((event.joined / event.max) * 100);
  const full = event.joined >= event.max;
  return (
    <div style={{ background: "#fff", borderRadius: 16, padding: 16, marginBottom: 12, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
      <div style={{ fontWeight: 700, fontSize: 15, color: "#111", marginBottom: 4 }}>{event.title}</div>
      <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
        <span style={{ fontSize: 13, color: "#E8613C", fontWeight: 600 }}>📅 {event.date}</span>
        <span style={{ fontSize: 13, color: "#888" }}>🕐 {event.time}</span>
      </div>
      <p style={{ fontSize: 13, color: "#555", margin: "0 0 12px", lineHeight: 1.4 }}>{event.desc}</p>
      <div style={{ marginBottom: 10 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
          <span style={{ fontSize: 12, color: "#888" }}>Участники</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: full ? "#EF4444" : "#10B981" }}>{event.joined}/{event.max}</span>
        </div>
        <div style={{ background: "#f0f0f0", borderRadius: 20, height: 6 }}>
          <div style={{ background: full ? "#EF4444" : "#10B981", borderRadius: 20, height: 6, width: `${pct}%`, transition: "width 0.3s" }} />
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar letter={event.avatar} size={28} />
          <span style={{ fontSize: 13, color: "#888" }}>{event.author}</span>
        </div>
        <button onClick={() => !full && onJoin(event.id)} style={{ background: full ? "#f0f0f0" : "#E8613C", color: full ? "#999" : "#fff", border: "none", borderRadius: 20, padding: "6px 14px", fontSize: 13, fontWeight: 600, cursor: full ? "default" : "pointer" }}>
          {full ? "Мест нет" : "Участвовать"}
        </button>
      </div>
    </div>
  );
}

function SearchBar({ value, onChange, placeholder }) {
  return (
    <div style={{ padding: "10px 16px 6px" }}>
      <div style={{ display: "flex", alignItems: "center", background: "#fff", borderRadius: 14, padding: "9px 14px", gap: 8, boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
        <span style={{ fontSize: 16, color: "#bbb" }}>🔍</span>
        <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={{ flex: 1, border: "none", outline: "none", fontSize: 14, color: "#222", background: "transparent" }} />
        {value && <button onClick={() => onChange("")} style={{ background: "none", border: "none", cursor: "pointer", color: "#bbb", fontSize: 16, padding: 0 }}>✕</button>}
      </div>
    </div>
  );
}

function BoostModal({ ad, onConfirm, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 24, width: "100%", maxWidth: 360, textAlign: "center" }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📌</div>
        <div style={{ fontSize: 18, fontWeight: 800, color: "#111", marginBottom: 8 }}>Поднять в топ</div>
        <div style={{ fontSize: 14, color: "#555", lineHeight: 1.5, marginBottom: 20 }}>Объявление «{ad.title}» будет показываться первым 7 дней.</div>
        <div style={{ background: "#fff8f6", borderRadius: 14, padding: 16, marginBottom: 20, border: "2px solid #F59E0B" }}>
          <div style={{ fontSize: 28, fontWeight: 900, color: "#F59E0B" }}>500 ₸</div>
          <div style={{ fontSize: 13, color: "#888", marginTop: 4 }}>за 7 дней в топе</div>
        </div>
        <button onClick={onConfirm} style={{ width: "100%", background: "#F59E0B", color: "#fff", border: "none", borderRadius: 14, padding: 14, fontWeight: 700, fontSize: 15, cursor: "pointer", marginBottom: 10 }}>Поднять за 500 ₸</button>
        <button onClick={onClose} style={{ width: "100%", background: "none", border: "none", color: "#888", fontSize: 14, cursor: "pointer" }}>Отмена</button>
      </div>
    </div>
  );
}

function AiModal({ onGenerate, onClose, loading }) {
  const [topic, setTopic] = useState("погода");
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 200, display: "flex", alignItems: "flex-end" }}>
      <div style={{ background: "#fff", borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#111" }}>Актобе Бот 🤖</div>
            <div style={{ fontSize: 13, color: "#888", marginTop: 2 }}>ИИ напишет пост и опубликует в ленте</div>
          </div>
          <button onClick={onClose} style={{ background: "#f0f0f0", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, margin: "18px 0" }}>
          {AI_TOPICS.map(t => (
            <button key={t.key} onClick={() => setTopic(t.key)} style={{ background: topic === t.key ? "#E8613C" : "#f5f5f5", color: topic === t.key ? "#fff" : "#333", border: "none", borderRadius: 12, padding: "11px 10px", fontSize: 13, fontWeight: topic === t.key ? 700 : 500, cursor: "pointer", textAlign: "left", transition: "all 0.15s" }}>
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={() => onGenerate(topic)} disabled={loading} style={{ width: "100%", background: loading ? "#f0f0f0" : "linear-gradient(135deg,#E8613C,#ff8c69)", color: loading ? "#aaa" : "#fff", border: "none", borderRadius: 14, padding: 14, fontWeight: 700, fontSize: 15, cursor: loading ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
          {loading ? (<><span style={{ display: "inline-block", width: 18, height: 18, border: "2px solid #ccc", borderTop: "2px solid #aaa", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />Генерирую...</>) : "✨ Сгенерировать и опубликовать"}
        </button>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("feed");
  const [data, setData] = useState(defaultData);
  const [showNew, setShowNew] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [feedCat, setFeedCat] = useState("Все");
  const [searchQ, setSearchQ] = useState("");
  const [boostAd, setBoostAd] = useState(null);
  const [newText, setNewText] = useState(""); const [newPostCat, setNewPostCat] = useState("Новости"); const [newPostImg, setNewPostImg] = useState(null);
  const [newAdTitle, setNewAdTitle] = useState(""); const [newAdPrice, setNewAdPrice] = useState(""); const [newAdDesc, setNewAdDesc] = useState(""); const [newAdCat, setNewAdCat] = useState("Вещи"); const [newAdImg, setNewAdImg] = useState(null);
  const [newEvTitle, setNewEvTitle] = useState(""); const [newEvDate, setNewEvDate] = useState(""); const [newEvTime, setNewEvTime] = useState(""); const [newEvDesc, setNewEvDesc] = useState(""); const [newEvMax, setNewEvMax] = useState("10");
  const fileRef = useRef(); const adFileRef = useRef();

  const loadData = async () => {
    try {
      const res = await db.get("city_data");
      if (res?.value) {
        setData(JSON.parse(res.value));
      } else {
        // хранилище пустое — записываем стартовые демо-данные один раз
        await db.set("city_data", JSON.stringify(defaultData));
        setData(defaultData);
      }
    } catch {
      try {
        await db.set("city_data", JSON.stringify(defaultData));
        setData(defaultData);
      } catch {}
    }
  };

  useEffect(() => {
    loadData();
    try { const u = localStorage.getItem(USER_KEY); if (u) setUser(JSON.parse(u)); } catch {}
    // обновляем общую ленту каждые 8 секунд, чтобы видеть посты других людей почти в реальном времени
    const interval = setInterval(loadData, 8000);
    return () => clearInterval(interval);
  }, []);

  const saveData = async d => {
    setData(d);
    try { await db.set("city_data", JSON.stringify(d)); } catch {}
  };
  const saveUser = u => { setUser(u); try { localStorage.setItem(USER_KEY, JSON.stringify(u)); } catch {} };
  const logout = () => { setUser(null); try { localStorage.removeItem(USER_KEY); } catch {} };

  const pushNotif = (text, d) => ({ ...d, notifications: [...(d.notifications || []), { text, time: "Только что", read: false }] });

  // Перечитываем актуальные общие данные перед изменением — снижает риск перезаписи чужих правок
  const freshData = async () => {
    try {
      const res = await db.get("city_data");
      return res?.value ? JSON.parse(res.value) : data;
    } catch { return data; }
  };

  const likePost = async id => {
    if (!user) return;
    const cur = await freshData();
    const post = cur.posts.find(p => p.id === id);
    let d = { ...cur, posts: cur.posts.map(p => { if (p.id !== id) return p; const lb = p.likedBy || []; const already = lb.includes(user.name); return { ...p, likes: already ? p.likes - 1 : p.likes + 1, likedBy: already ? lb.filter(n => n !== user.name) : [...lb, user.name] }; }) };
    if (post && post.author !== user.name && !(post.likedBy || []).includes(user.name)) d = pushNotif(`${user.name} лайкнул ваш пост`, d);
    saveData(d);
  };

  const commentPost = async (id, text) => {
    if (!user) return;
    const cur = await freshData();
    const post = cur.posts.find(p => p.id === id);
    let d = { ...cur, posts: cur.posts.map(p => p.id === id ? { ...p, comments: [...p.comments, { text, author: user.name }] } : p) };
    if (post && post.author !== user.name) d = pushNotif(`${user.name} прокомментировал ваш пост`, d);
    saveData(d);
  };

  const joinEvent = async id => {
    const cur = await freshData();
    saveData({ ...cur, events: cur.events.map(e => e.id === id && e.joined < e.max ? { ...e, joined: e.joined + 1 } : e) });
  };

  const addPost = async () => {
    if (!newText.trim() || !user) return;
    const cur = await freshData();
    saveData({ ...cur, posts: [{ id: Date.now(), author: user.name, avatar: user.avatar, time: "Только что", text: newText, likes: 0, likedBy: [], comments: [], category: newPostCat, image: newPostImg }, ...cur.posts] });
    setNewText(""); setNewPostImg(null); setShowNew(false);
  };

  const addAd = async () => {
    if (!newAdTitle.trim() || !user) return;
    const cur = await freshData();
    saveData({ ...cur, ads: [{ id: Date.now(), title: newAdTitle, price: newAdPrice || "Договорная", category: newAdCat, author: user.name, avatar: user.avatar, desc: newAdDesc, image: newAdImg, pinned: false, verified: false }, ...cur.ads] });
    setNewAdTitle(""); setNewAdPrice(""); setNewAdDesc(""); setNewAdImg(null); setShowNew(false);
  };

  const addEvent = async () => {
    if (!newEvTitle.trim() || !user) return;
    const cur = await freshData();
    saveData({ ...cur, events: [{ id: Date.now(), title: newEvTitle, date: newEvDate || "Скоро", time: newEvTime || "TBD", author: user.name, avatar: user.avatar, desc: newEvDesc, joined: 1, max: parseInt(newEvMax) || 10 }, ...cur.events] });
    setNewEvTitle(""); setNewEvDate(""); setNewEvTime(""); setNewEvDesc(""); setNewEvMax("10"); setShowNew(false);
  };

  const confirmBoost = async () => {
    if (!boostAd) return;
    const cur = await freshData();
    saveData({ ...cur, ads: cur.ads.map(a => a.id === boostAd.id ? { ...a, pinned: true } : a) });
    setBoostAd(null);
  };

  const generateAiPost = async (topicKey) => {
    setAiLoading(true);
    const topic = AI_TOPICS.find(t => t.key === topicKey);
    let prompt = topic.prompt;

    // Для темы "погода" подтягиваем реальные данные с открытого API (без ключей)
    if (topicKey === "погода") {
      try {
        const wRes = await fetch("https://wttr.in/Aktobe?format=j1");
        const wJson = await wRes.json();
        const cur = wJson.current_condition?.[0];
        if (cur) {
          const temp = cur.temp_C;
          const feels = cur.FeelsLikeC;
          const desc = cur.lang_ru?.[0]?.value || cur.weatherDesc?.[0]?.value || "";
          const wind = cur.windspeedKmph;
          prompt = `Напиши короткий утренний пост о погоде в Актобе на сегодня, используя РЕАЛЬНЫЕ данные: температура ${temp}°C, ощущается как ${feels}°C, состояние неба: ${desc}, ветер ${wind} км/ч. Дай практичный совет жителям исходя из этой погоды (если жара — про воду и тень/мороженое, если холодно — про одежду, если ветер сильный — предупреди). Стиль — дружелюбный городской бот, без официоза. 2-3 предложения с эмодзи. Только сам текст поста, без вступлений.`;
        }
      } catch {
        // если погодный API недоступен — используем запасной промпт с примерными цифрами
      }
    }

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 1000, messages: [{ role: "user", content: prompt }] })
      });
      const json = await res.json();
      const text = json.content?.[0]?.text || "Не удалось сгенерировать пост.";
      const now = new Date();
      const timeStr = `Сегодня ${now.getHours().toString().padStart(2,"0")}:${now.getMinutes().toString().padStart(2,"0")}`;
      const cur = await freshData();
      saveData({ ...cur, posts: [{ id: Date.now(), author: "Актобе Бот 🤖", avatar: "А", time: timeStr, text, likes: 0, likedBy: [], comments: [], category: "Новости", verified: true, image: null }, ...cur.posts] });
      setShowAi(false);
    } catch {
      alert("Ошибка генерации. Попробуй ещё раз.");
    }
    setAiLoading(false);
  };

  if (!user) return <Onboarding onDone={saveUser} />;

  const unread = (data.notifications || []).filter(n => !n.read).length;
  const q = searchQ.toLowerCase();
  const filteredPosts = data.posts.filter(p => (feedCat === "Все" || p.category === feedCat) && (!q || p.text.toLowerCase().includes(q) || p.author.toLowerCase().includes(q)));
  const sortedAds = [...data.ads].sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).filter(a => !q || a.title.toLowerCase().includes(q) || a.desc.toLowerCase().includes(q) || a.author.toLowerCase().includes(q));
  const filteredEvents = data.events.filter(e => !q || e.title.toLowerCase().includes(q) || e.desc.toLowerCase().includes(q));

  const inp = { width: "100%", border: "1px solid #e5e5e5", borderRadius: 10, padding: "10px 12px", fontSize: 14, outline: "none", boxSizing: "border-box", marginBottom: 10 };
  const TABS = [["feed","🏠","Лента"],["ads","📋","Объявы"],["events","🎉","Отдых"],["notifs","🔔","Уведомл."],["profile","👤","Профиль"]];

  return (
    <div style={{ fontFamily: "'Inter',-apple-system,sans-serif", background: "#F4F5F7", minHeight: "100vh", maxWidth: 480, margin: "0 auto" }}>
      {tab !== "profile" && (
        <div style={{ background: "#fff", padding: "14px 20px 10px", position: "sticky", top: 0, zIndex: 10, boxShadow: "0 1px 0 #f0f0f0" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 21, fontWeight: 900, color: "#111", letterSpacing: -0.5 }}>Актобе <span style={{ color: "#E8613C" }}>•</span></div>
              <div style={{ fontSize: 11, color: "#aaa" }}>Привет, {user.name.split(" ")[0]} 👋</div>
            </div>
            {tab !== "notifs" && (
              <div style={{ display: "flex", gap: 8 }}>
                {tab === "feed" && (
                  <button onClick={() => setShowAi(true)} style={{ background: "linear-gradient(135deg,#8B5CF6,#06B6D4)", color: "#fff", border: "none", borderRadius: 22, padding: "8px 14px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>🤖 Бот</button>
                )}
                <button onClick={() => setShowNew(true)} style={{ background: "#E8613C", color: "#fff", border: "none", borderRadius: 22, padding: "8px 16px", fontWeight: 700, fontSize: 13, cursor: "pointer" }}>+ Добавить</button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === "feed" && (
        <div style={{ background: "#fff", borderBottom: "1px solid #f0f0f0" }}>
          <div style={{ display: "flex", overflowX: "auto", padding: "0 16px", gap: 4, scrollbarWidth: "none" }}>
            {FEED_CATS.map(c => (
              <button key={c} onClick={() => setFeedCat(c)} style={{ flexShrink: 0, background: "none", border: "none", padding: "10px 8px", fontSize: 13, fontWeight: feedCat === c ? 700 : 400, color: feedCat === c ? "#E8613C" : "#888", borderBottom: feedCat === c ? "2px solid #E8613C" : "2px solid transparent", cursor: "pointer" }}>{c}</button>
            ))}
          </div>
        </div>
      )}

      {["feed","ads","events"].includes(tab) && (
        <SearchBar value={searchQ} onChange={setSearchQ} placeholder={tab === "feed" ? "Поиск по ленте..." : tab === "ads" ? "Поиск по объявлениям..." : "Поиск по событиям..."} />
      )}

      <div style={{ padding: tab === "profile" || tab === "notifs" ? "0 0 80px" : "10px 16px 80px" }}>
        {tab === "feed" && (filteredPosts.length === 0
          ? <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}><div style={{ fontSize: 36 }}>🔍</div><div style={{ marginTop: 8 }}>Ничего не найдено</div></div>
          : filteredPosts.map(p => <PostCard key={p.id} post={p} user={user} onLike={likePost} onComment={commentPost} />)
        )}
        {tab === "ads" && (sortedAds.length === 0
          ? <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}><div style={{ fontSize: 36 }}>🔍</div><div style={{ marginTop: 8 }}>Ничего не найдено</div></div>
          : sortedAds.map(a => <AdCard key={a.id} ad={a} user={user} onBoost={ad => setBoostAd(ad)} />)
        )}
        {tab === "events" && (filteredEvents.length === 0
          ? <div style={{ textAlign: "center", padding: "50px 20px", color: "#aaa" }}><div style={{ fontSize: 36 }}>🔍</div><div style={{ marginTop: 8 }}>Ничего не найдено</div></div>
          : filteredEvents.map(e => <EventCard key={e.id} event={e} onJoin={joinEvent} />)
        )}
        {tab === "notifs" && <NotifScreen notifs={data.notifications || []} onClear={() => saveData({ ...data, notifications: [] })} />}
        {tab === "profile" && <ProfileScreen user={user} data={data} onEdit={saveUser} onLogout={logout} />}
      </div>

      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, background: "#fff", borderTop: "1px solid #f0f0f0", display: "flex", zIndex: 20 }}>
        {TABS.map(([key, icon, label]) => (
          <button key={key} onClick={() => { setTab(key); setSearchQ(""); }} style={{ flex: 1, background: "none", border: "none", padding: "8px 0 10px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 1, position: "relative" }}>
            <span style={{ fontSize: 18 }}>{icon}</span>
            {key === "notifs" && unread > 0 && tab !== "notifs" && (
              <span style={{ position: "absolute", top: 4, right: "calc(50% - 16px)", background: "#EF4444", color: "#fff", fontSize: 9, fontWeight: 800, padding: "2px 5px", borderRadius: 10 }}>{unread}</span>
            )}
            <span style={{ fontSize: 9, fontWeight: tab === key ? 700 : 400, color: tab === key ? "#E8613C" : "#aaa" }}>{label}</span>
            {tab === key && <div style={{ width: 3, height: 3, borderRadius: "50%", background: "#E8613C", marginTop: 1 }} />}
          </button>
        ))}
      </div>

      {boostAd && <BoostModal ad={boostAd} onConfirm={confirmBoost} onClose={() => setBoostAd(null)} />}
      {showAi && <AiModal onGenerate={generateAiPost} onClose={() => setShowAi(false)} loading={aiLoading} />}

      {showNew && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "flex-end" }}>
          <div style={{ background: "#fff", borderRadius: "20px 20px 0 0", padding: 24, width: "100%", maxWidth: 480, margin: "0 auto", maxHeight: "88vh", overflowY: "auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Avatar letter={user.avatar} size={32} />
                <span style={{ fontWeight: 800, fontSize: 16 }}>{tab === "feed" ? "Новый пост" : tab === "ads" ? "Объявление" : "Мероприятие"}</span>
              </div>
              <button onClick={() => setShowNew(false)} style={{ background: "#f0f0f0", border: "none", borderRadius: "50%", width: 32, height: 32, cursor: "pointer", fontSize: 16 }}>✕</button>
            </div>
            {tab === "feed" && (<>
              <select value={newPostCat} onChange={e => setNewPostCat(e.target.value)} style={inp}>{FEED_CATS.filter(c => c !== "Все").map(c => <option key={c}>{c}</option>)}</select>
              <textarea value={newText} onChange={e => setNewText(e.target.value)} placeholder="Что происходит в Актобе?" style={{ ...inp, height: 110, resize: "none" }} />
              <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={async e => { if (e.target.files[0]) setNewPostImg(await toBase64(e.target.files[0])); }} />
              {newPostImg ? <div style={{ position: "relative", marginBottom: 10 }}><img src={newPostImg} style={{ width: "100%", borderRadius: 10, maxHeight: 150, objectFit: "cover" }} /><button onClick={() => setNewPostImg(null)} style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", width: 26, height: 26, cursor: "pointer" }}>✕</button></div>
                : <button onClick={() => fileRef.current.click()} style={{ width: "100%", background: "#f8f8f8", border: "1px dashed #ddd", borderRadius: 10, padding: 10, color: "#888", fontSize: 13, cursor: "pointer", marginBottom: 10 }}>📷 Добавить фото</button>}
              <button onClick={addPost} style={{ width: "100%", background: "#E8613C", color: "#fff", border: "none", borderRadius: 12, padding: 13, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Опубликовать</button>
            </>)}
            {tab === "ads" && (<>
              <select value={newAdCat} onChange={e => setNewAdCat(e.target.value)} style={inp}><option>Вещи</option><option>Услуги</option><option>Недвижимость</option><option>Авто</option><option>Работа</option></select>
              <input value={newAdTitle} onChange={e => setNewAdTitle(e.target.value)} placeholder="Заголовок" style={inp} />
              <input value={newAdPrice} onChange={e => setNewAdPrice(e.target.value)} placeholder="Цена (например: 15 000 ₸)" style={inp} />
              <textarea value={newAdDesc} onChange={e => setNewAdDesc(e.target.value)} placeholder="Описание" style={{ ...inp, height: 80, resize: "none" }} />
              <input ref={adFileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={async e => { if (e.target.files[0]) setNewAdImg(await toBase64(e.target.files[0])); }} />
              {newAdImg ? <div style={{ position: "relative", marginBottom: 10 }}><img src={newAdImg} style={{ width: "100%", borderRadius: 10, maxHeight: 140, objectFit: "cover" }} /><button onClick={() => setNewAdImg(null)} style={{ position: "absolute", top: 6, right: 6, background: "rgba(0,0,0,0.5)", color: "#fff", border: "none", borderRadius: "50%", width: 26, height: 26, cursor: "pointer" }}>✕</button></div>
                : <button onClick={() => adFileRef.current.click()} style={{ width: "100%", background: "#f8f8f8", border: "1px dashed #ddd", borderRadius: 10, padding: 10, color: "#888", fontSize: 13, cursor: "pointer", marginBottom: 10 }}>📷 Фото товара</button>}
              <button onClick={addAd} style={{ width: "100%", background: "#E8613C", color: "#fff", border: "none", borderRadius: 12, padding: 13, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Разместить</button>
            </>)}
            {tab === "events" && (<>
              <input value={newEvTitle} onChange={e => setNewEvTitle(e.target.value)} placeholder="Название" style={inp} />
              <input value={newEvDate} onChange={e => setNewEvDate(e.target.value)} placeholder="Дата (например: Сб, 28 июня)" style={inp} />
              <input value={newEvTime} onChange={e => setNewEvTime(e.target.value)} placeholder="Время (например: 18:00)" style={inp} />
              <textarea value={newEvDesc} onChange={e => setNewEvDesc(e.target.value)} placeholder="Описание" style={{ ...inp, height: 80, resize: "none" }} />
              <input value={newEvMax} onChange={e => setNewEvMax(e.target.value)} placeholder="Макс. участников" type="number" style={inp} />
              <button onClick={addEvent} style={{ width: "100%", background: "#E8613C", color: "#fff", border: "none", borderRadius: 12, padding: 13, fontWeight: 700, fontSize: 15, cursor: "pointer" }}>Создать</button>
            </>)}
          </div>
        </div>
      )}
    </div>
  );
}
