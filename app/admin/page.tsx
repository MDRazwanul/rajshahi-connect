'use client';
import { useState, useEffect } from 'react';
import { auth, db } from '@/lib/firebase';
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import {
  collection, getDocs, addDoc, updateDoc, doc, serverTimestamp, query, orderBy
} from 'firebase/firestore';

export default function Admin() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => onAuthStateChanged(auth, u => { setUser(u); setLoading(false); }), []);
  useEffect(() => { if (user) loadReports(); }, [user]);

  const login = async () => {
    try { await signInWithEmailAndPassword(auth, email, password); }
    catch (e: any) { alert('লগইন ব্যর্থ: ' + e.message); }
  };
  const logout = () => signOut(auth);

  const loadReports = async () => {
    const snap = await getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc')));
    setReports(snap.docs.map(d => ({ id: d.id, ...d.data() })));
  };

  const banUser = async (r: any) => {
    if (!confirm('এই ব্যবহারকারীকে ব্যান করতে চান?')) return;
    await addDoc(collection(db, 'bans'), {
      deviceId: r.reportedId, reason: 'Community rules violation', active: true, bannedAt: serverTimestamp()
    });
    await updateDoc(doc(db, 'reports', r.id), { status: 'banned' });
    alert('✅ ব্যান করা হয়েছে'); loadReports();
  };
  const dismiss = async (id: string) => { await updateDoc(doc(db, 'reports', id), { status: 'dismissed' }); loadReports(); };

  if (loading) return <div className="p-8 text-center">লোড হচ্ছে...</div>;

  if (!user) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-sm">
        <h1 className="text-2xl font-bold mb-6 text-center">🔐 অ্যাডমিন লগইন</h1>
        <input type="email" placeholder="ইমেইল" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 border rounded mb-3" />
        <input type="password" placeholder="পাসওয়ার্ড" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 border rounded mb-4" />
        <button onClick={login} className="w-full py-3 bg-emerald-700 text-white rounded-lg font-bold hover:bg-emerald-800">লগইন</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-emerald-700">🛡️ অ্যাডমিন প্যানেল</h1>
          <button onClick={logout} className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">লগআউট</button>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-xl font-bold mb-4">রিপোর্টস ({reports.filter(r => r.status === 'pending').length} pending)</h2>
          {reports.length === 0 ? <p className="text-gray-500">কোনো রিপোর্ট নেই</p> : (
            <div className="space-y-4">
              {reports.map((r) => (
                <div key={r.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <span className={`px-2 py-1 rounded text-xs ${r.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : r.status === 'banned' ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>{r.status}</span>
                      <p className="text-xs text-gray-500 mt-1">রিপোর্টার: {r.reporterId}</p>
                      <p className="text-xs text-gray-500">অভিযুক্ত: {r.reportedId}</p>
                    </div>
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => banUser(r)} className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600">ব্যান</button>
                        <button onClick={() => dismiss(r.id)} className="px-3 py-1 bg-gray-500 text-white rounded text-sm hover:bg-gray-600">বাতিল</button>
                      </div>
                    )}
                  </div>
                  <div className="bg-gray-50 rounded p-3 max-h-60 overflow-y-auto">
                    {r.messages?.map((m: any, i: number) => (
                      <div key={i} className={`mb-1 ${m.sender === 'you' ? 'text-emerald-700' : 'text-gray-800'}`}>
                        <span className="text-xs font-bold">{m.sender}:</span> {m.text}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}