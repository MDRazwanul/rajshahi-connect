'use client';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import {
  collection, addDoc, getDocs, query, where, orderBy, limit,
  doc, onSnapshot, updateDoc, deleteDoc, serverTimestamp, setDoc
} from 'firebase/firestore';

const getDeviceId = () => {
  if (typeof window === 'undefined') return '';
  let id = localStorage.getItem('rajshahi_device_id');
  if (!id) {
    id = 'device_' + Math.random().toString(36).slice(2, 14);
    localStorage.setItem('rajshahi_device_id', id);
  }
  return id;
};

export default function Home() {
  const [status, setStatus] = useState('idle');
  const [roomId, setRoomId] = useState<string | null>(null);
  const [partnerId, setPartnerId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [online, setOnline] = useState(0);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { checkIfBanned(); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  useEffect(() => {
    const deviceId = getDeviceId();
    const ref = doc(db, 'presence', deviceId);
    const beat = () => setDoc(ref, { lastSeen: serverTimestamp() }, { merge: true });
    beat();
    const iv = setInterval(beat, 10000);
    const cutoff = new Date(Date.now() - 30000);
    const q = query(collection(db, 'presence'), where('lastSeen', '>=', cutoff));
    const unsub = onSnapshot(q, snap => setOnline(snap.size));
    return () => { clearInterval(iv); unsub(); deleteDoc(ref).catch(() => {}); };
  }, []);

  const checkIfBanned = async () => {
    const q = query(collection(db, 'bans'),
      where('deviceId', '==', getDeviceId()), where('active', '==', true));
    const snap = await getDocs(q);
    if (!snap.empty) setStatus('banned');
  };

  const listenToMessages = (id: string) => {
    const q = query(collection(db, 'rooms', id, 'messages'), orderBy('createdAt'));
    onSnapshot(q, (snap) => setMessages(snap.docs.map(d => ({ id: d.id, ...d.data() }))));
  };

  const findPartner = async () => {
    setStatus('searching');
    const deviceId = getDeviceId();
    const q = query(collection(db, 'rooms'), where('status', '==', 'waiting'), limit(20));
    const snap = await getDocs(q);
    const availableRoom = snap.docs.find(d => d.data().deviceId !== deviceId);
    if (availableRoom) {
      await updateDoc(doc(db, 'rooms', availableRoom.id), {
        status: 'active', partnerDeviceId: deviceId, startedAt: serverTimestamp()
      });
      setRoomId(availableRoom.id);
      setPartnerId(availableRoom.data().deviceId);
      setStatus('chatting');
      listenToMessages(availableRoom.id);
    } else {
      const newRoom = await addDoc(collection(db, 'rooms'), {
        deviceId, status: 'waiting', createdAt: serverTimestamp()
      });
      setRoomId(newRoom.id);
            onSnapshot(doc(db, 'rooms', newRoom.id), (s) => {
        const d = s.data();
        if (d?.status === 'active') {
          setPartnerId(d.partnerDeviceId);
          setStatus('chatting');
          listenToMessages(s.id);
        }
      });

  const sendMessage = async () => {
    if (!input.trim() || !roomId) return;
    await addDoc(collection(db, 'rooms', roomId, 'messages'), {
      text: input, sender: getDeviceId(), createdAt: serverTimestamp()
    });
    setInput('');
  };

  const reportUser = async () => {
    if (!confirm('এই ব্যবহারকারীকে রিপোর্ট করতে চান?')) return;
    const myId = getDeviceId();
    await addDoc(collection(db, 'reports'), {
      roomId, reporterId: myId, reportedId: partnerId,
      messages: messages.map(m => ({ text: m.text, sender: m.sender === myId ? 'you' : 'stranger' })),
      status: 'pending', createdAt: serverTimestamp()
    });
    alert('✅ রিপোর্ট পাঠানো হয়েছে।');
    leaveChat();
  };

  const leaveChat = async () => {
    if (roomId) { try { await deleteDoc(doc(db, 'rooms', roomId)); } catch (e) {} }
    setRoomId(null); setPartnerId(null); setMessages([]); setStatus('idle');
  };

  /* ---------- BANNED ---------- */
  if (status === 'banned') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 text-center" style={{ background: '#1a1a1a' }}>
        <div>
          <h1 className="text-4xl font-extrabold mb-4" style={{ color: '#e8590c' }}>⛔ আপনি ব্যান আছেন</h1>
          <p className="text-gray-300">কমিউনিটি নিয়ম ভঙ্গের কারণে এই ডিভাইস ব্যান করা হয়েছে।</p>
        </div>
      </div>
    );
  }

  /* ---------- IDLE : THE PADMA ---------- */
  if (status === 'idle') {
    const boats = Math.min(online, 8);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8"
        style={{
             backgroundColor: '#f7f1e3',
   backgroundImage: 'repeating-linear-gradient(45deg, rgba(194,24,91,.03) 0 1px, transparent 1px 9px), repeating-linear-gradient(-45deg, rgba(14,116,144,.04) 0 1px, transparent 1px 9px)'
        }}>
        <style>{`
          @keyframes drift { 0%{transform:translateX(-6px)} 50%{transform:translateX(6px)} 100%{transform:translateX(-6px)} }
          @keyframes bob { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-3px) rotate(1deg)} }
          @keyframes ring { 0%{r:8;opacity:.9} 100%{r:22;opacity:0} }
          @keyframes fadeup { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
          .drift{animation:drift 7s ease-in-out infinite}
          .bob{animation:bob 4s ease-in-out infinite}
          .fu{animation:fadeup .7s ease both}
        `}</style>

        <div className="w-full max-w-4xl fu">
          {/* top brand line */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ background: '#0e7490' }} />
              <span className="w-3 h-3 rounded-full" style={{ background: '#c2185b' }} />
              <span className="ml-2 font-bold tracking-widest text-sm" style={{ color: '#1a1a1a' }}>রাজশাহী কানেক্ট</span>
            </div>
            <span className="text-xs px-3 py-1 rounded-full border" style={{ borderColor: '#0e7490', color: '#0e7490' }}>
              ১৮+ · টেক্সট অনলি
            </span>
          </div>

          {/* headline */}
          <h1 className="font-extrabold leading-[1.05] mb-2" style={{ color: '#1a1a1a', fontSize: 'clamp(2.4rem,7vw,4.4rem)' }}>
            পদ্মার দুই পাড়,<br />
            <span style={{ color: '#0e7490' }}>এক</span> কথা।
          </h1>
          <p className="text-gray-600 mb-8 max-w-md" style={{ fontSize: '1.05rem' }}>
            অচেনা একজন রাজশাহী মানুষ — বোয়ালিয়া থেকে রাজপাড়া, RU থেকে পদ্মা ঘাট — কথা বলুন, কোনো সাইনআপ ছাড়াই।
          </p>

          {/* THE RIVER */}
          <div className="relative my-6">
            <svg viewBox="0 0 800 240" className="w-full h-auto">
              <defs>
                <linearGradient id="padma" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#147d8a" />
                  <stop offset="100%" stopColor="#0b4f5c" />
                </linearGradient>
              </defs>
              {/* water */}
              <path d="M0,110 Q200,80 400,110 T800,110 L800,190 Q600,220 400,190 T0,190 Z" fill="url(#padma)" opacity=".92" />
              {/* sun / mango */}
              <circle cx="90" cy="55" r="20" fill="#f59e0b" opacity=".85" />
              {/* connection arc */}
              <path d="M120,110 Q400,20 680,110" fill="none" stroke="#c2185b" strokeWidth="2" strokeDasharray="5 6" opacity=".7" />
              <circle r="5" fill="#c2185b">
                <animateMotion dur="4s" repeatCount="indefinite" path="M120,110 Q400,20 680,110" />
              </circle>
              {/* left bank : you */}
              <circle cx="120" cy="110" r="8" fill="#1a1a1a" />
              <circle cx="120" cy="110" fill="none" stroke="#1a1a1a" strokeWidth="2" style={{ animation: 'ring 2s ease-out infinite' }} />
              <text x="120" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1a1a1a">আপনি</text>
              {/* right bank : stranger */}
              <circle cx="680" cy="110" r="8" fill="#0e7490" />
              <circle cx="680" cy="110" fill="none" stroke="#0e7490" strokeWidth="2" style={{ animation: 'ring 2s ease-out infinite .6s' }} />
              <text x="680" y="92" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0e7490">অচেনা</text>
              {/* boats */}
              {Array.from({ length: boats }).map((_, i) => {
                const x = 160 + i * 70;
                return (
                  <g key={i} className="bob" style={{ animationDelay: `${i * 0.4}s` }}>
                    <path d={`M${x},150 q10,14 20,0 z`} fill="#f7f1e3" />
                    <line x1={x + 10} y1={150} x2={x + 10} y2={138} stroke="#f7f1e3" strokeWidth="1.5" />
                    <path d={`M${x + 10},138 l8,8 l-8,0 z`} fill="#f7f1e3" />
                  </g>
                );
              })}
              {boats === 0 && (
                <text x="400" y="160" textAnchor="middle" fontSize="13" fill="#e0d6c0" fontStyle="italic">নদী শান্ত — প্রথম নৌকা আপনি হোন</text>
              )}
            </svg>
          </div>

          {/* online = boats metric */}
          <div className="flex items-center gap-2 mb-8 text-sm" style={{ color: '#0b4f5c' }}>
            <span className="w-2 h-2 rounded-full" style={{ background: '#0e7490' }} />
            {online > 0
              ? <span>🛶 <b>{online.toLocaleString('en-US')}</b> জন এখন পদ্মায় ভাসছে</span>
              : <span>এখন কেউ নেই — শুরু করলে আপনিই প্রথম</span>}
          </div>

          {/* CTA */}
          <div className="flex flex-wrap items-center gap-3 mb-8">
            <button onClick={findPartner}
              className="px-8 py-4 rounded-full text-white text-lg font-bold shadow-lg transition hover:scale-[1.02]"
              style={{ background: '#1a1a1a' }}>
              নদী পার হন 🛶
            </button>
            <span className="text-sm text-gray-500">অথবা</span>
            <button onClick={findPartner}
              className="px-6 py-4 rounded-full font-bold transition hover:scale-[1.02]"
              style={{ background: '#0e7490', color: '#fff' }}>
              দ্রুত খুঁজুন →
            </button>
          </div>

          {/* silk-tag features */}
          <div className="flex flex-wrap gap-2 mb-6">
            {['কোনো সাইনআপ নেই', 'চ্যাট অস্থায়ী', 'ছেড়ে দিলে মুছে যায়', 'শুধু রাজশাহী'].map((t, i) => (
              <span key={i} className="text-xs px-3 py-1.5 rounded-full"
                style={{ background: '#fff', border: '1px solid #e6dcc8', color: '#5b5343' }}>
                {t}
              </span>
            ))}
          </div>

          <p className="text-xs text-gray-500 max-w-lg">
            আমরা কোনো চ্যাট সেভ করি না — দুজনে বেরিয়ে গেলেই মুছে যায়। শুধু রিপোর্ট করা চ্যাট নিরাপত্তার জন্য রাখা হয়।
          </p>

          {/* footer */}
          <div className="mt-10 pt-6 border-t flex flex-wrap justify-between items-center text-sm" style={{ borderColor: '#e6dcc8' }}>
            <span className="text-gray-500">About · Help · Terms · Privacy</span>
            <Link href="/admin" className="font-bold" style={{ color: '#0e7490' }}>অ্যাডমিন লগইন →</Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- SEARCHING ---------- */
  if (status === 'searching') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#f7f1e3' }}>
        <div className="text-center">
          <svg viewBox="0 0 200 120" className="w-52 h-auto mx-auto mb-6 drift">
            <path d="M0,60 Q50,40 100,60 T200,60 L200,90 Q150,110 100,90 T0,90 Z" fill="#147d8a" opacity=".9" />
            <g className="bob">
              <path d="M90,55 q10,14 20,0 z" fill="#f7f1e3" />
              <line x1="100" y1="55" x2="100" y2="40" stroke="#f7f1e3" strokeWidth="1.5" />
              <path d="M100,40 l10,10 l-10,0 z" fill="#f7f1e3" />
            </g>
          </svg>
          <p className="text-lg font-bold" style={{ color: '#0b4f5c' }}>নৌকা পার হচ্ছে...</p>
          <p className="text-sm text-gray-500 mt-1">একজন অচেনা মানুষ খোঁজা হচ্ছে</p>
          <button onClick={leaveChat} className="mt-6 text-red-600 hover:underline text-sm">ফিরে যান</button>
        </div>
      </div>
    );
  }

  /* ---------- CHATTING ---------- */
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4" style={{ background: '#f7f1e3' }}>
      <div className="w-full max-w-md rounded-2xl overflow-hidden shadow-2xl" style={{ background: '#fff' }}>
        <div className="p-4 flex justify-between items-center" style={{ background: '#1a1a1a', color: '#fff' }}>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: '#0e7490' }} />
            <span className="font-bold">অচেনা · পদ্মার ওপার</span>
          </div>
          <div className="flex gap-2">
            <button onClick={reportUser} className="text-xs px-3 py-1 rounded-full" style={{ background: '#c2185b' }}>রিপোর্ট</button>
            <button onClick={leaveChat} className="text-xs px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,.15)' }}>ছুটি</button>
          </div>
        </div>
        <div className="h-96 overflow-y-auto p-4 space-y-2" style={{ background: '#f7f1e3' }}>
          {messages.map((m) => {
            const isMe = m.sender === getDeviceId();
            return (
              <div key={m.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[80%] p-3 rounded-2xl text-sm"
                  style={isMe ? { background: '#0e7490', color: '#fff' } : { background: '#fff', color: '#1a1a1a', border: '1px solid #e6dcc8' }}>
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
        <div className="p-3 flex gap-2" style={{ borderTop: '1px solid #e6dcc8' }}>
          <input value={input} onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
            placeholder="মেসেজ লিখুন..."
            className="flex-1 p-3 rounded-lg border focus:outline-none" style={{ borderColor: '#e6dcc8' }} />
          <button onClick={sendMessage} className="px-6 rounded-lg font-bold text-white" style={{ background: '#1a1a1a' }}>পাঠান</button>
        </div>
      </div>
    </div>
       );
     }
   }