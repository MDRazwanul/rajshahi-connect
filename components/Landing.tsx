'use client';

export default function Landing({ onStart, online }: { onStart: () => void; online: number }) {
  return (
    <div className="relative w-full max-w-5xl mx-auto rounded-3xl bg-gradient-to-br from-emerald-50 via-white to-amber-50 border border-emerald-100 shadow-xl overflow-hidden">
      <style>{`
        @keyframes floaty { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        @keyframes pulseDot { 0%,100%{opacity:1} 50%{opacity:.4} }
        .floaty { animation: floaty 5s ease-in-out infinite; }
        .pulseDot { animation: pulseDot 1.6s ease-in-out infinite; }
      `}</style>

      <div className="grid md:grid-cols-2 gap-8 p-8 md:p-12">
        {/* LEFT: copy + CTA */}
        <div className="flex flex-col justify-center">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex -space-x-2">
              <span className="w-9 h-9 rounded-full bg-emerald-700 shadow" />
              <span className="w-9 h-9 rounded-full bg-rose-600 shadow" />
            </div>
            <span className="font-bold tracking-wide text-emerald-900">রাজশাহী কানেক্ট</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold text-emerald-800 leading-tight mb-3">
            একজন অচেনা <span className="text-amber-600">রাজশাহী</span> মানুষের সাথে কথা বলুন।
          </h1>
          <p className="text-gray-600 mb-5">শুধু টেক্সট। কোনো সাইনআপ নেই।</p>

          <div className="flex items-center gap-2 mb-6 text-sm text-gray-700">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 pulseDot" />
            {online > 0 ? (
              <span><b className="text-emerald-800">{online.toLocaleString('en-US')}</b> জন এখন অনলাইন</span>
            ) : (
              <span>প্রথম মানুষ হন — শুরু করুন 👋</span>
            )}
          </div>

          <div className="flex gap-3 mb-6">
            <button onClick={onStart}
              className="flex-1 py-4 bg-emerald-700 text-white rounded-full text-lg font-bold hover:bg-emerald-800 shadow-lg transition">
              চ্যাট শুরু করুন
            </button>
            <button onClick={onStart}
              className="px-5 bg-amber-500 text-white rounded-full text-xl font-bold hover:bg-amber-600 shadow-lg transition">→</button>
          </div>

          <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-gray-700 mb-4">
            <span>✓ কোনো সাইনআপ নেই</span>
            <span>✓ চ্যাট অস্থায়ী</span>
            <span>✓ ছেড়ে দিলে মুছে যায়</span>
            <span>✓ ১৮+ শুধু</span>
          </div>
          <p className="text-xs text-gray-500">
            আমরা কোনো চ্যাট সেভ করি না। চ্যাট মুছে যায় যখন দুজনেই বেরিয়ে যান। শুধু রিপোর্ট করা চ্যাট সেফটির জন্য রাখা হয়।
          </p>
        </div>

        {/* RIGHT: Rajshahi map + bubbles */}
        <div className="relative min-h-[320px]">
          <svg viewBox="0 0 400 320" className="w-full h-full opacity-90">
            {/* soft land blob */}
            <path d="M40,160 Q60,60 180,50 Q320,40 360,150 Q380,250 250,290 Q90,310 40,160 Z"
              fill="#d1fae5" stroke="#10b981" strokeWidth="1.5" strokeDasharray="4 4" />
            {/* arcs */}
            <path id="a1" d="M120,180 Q150,120 160,220" fill="none" stroke="#059669" strokeWidth="1.5" opacity=".6"/>
            <path id="a2" d="M200,120 Q230,200 200,260" fill="none" stroke="#f59e0b" strokeWidth="1.5" opacity=".6"/>
            <path id="a3" d="M260,160 Q290,120 300,200" fill="none" stroke="#059669" strokeWidth="1.5" opacity=".6"/>
            <path id="a4" d="M90,120 Q200,80 320,120" fill="none" stroke="#f59e0b" strokeWidth="1.5" opacity=".6"/>
            {/* moving dots */}
            <circle r="4" fill="#047857"><animateMotion dur="3s" repeatCount="indefinite"><mpath href="#a1"/></animateMotion></circle>
            <circle r="4" fill="#d97706"><animateMotion dur="4s" repeatCount="indefinite"><mpath href="#a2"/></animateMotion></circle>
            <circle r="4" fill="#047857"><animateMotion dur="3.5s" repeatCount="indefinite"><mpath href="#a3"/></animateMotion></circle>
            <circle r="4" fill="#d97706"><animateMotion dur="5s" repeatCount="indefinite"><mpath href="#a4"/></animateMotion></circle>
            {/* area dots + labels */}
            {[
              [120,180,'বোয়ালিয়া'],[200,120,'রাজপাড়া'],[260,160,'সাহেব বাজার'],
              [160,220,'রাজশাহী ইউ'],[300,200,'RUET'],[200,260,'পদ্মা ঘাট'],
              [90,120,'মতিহার'],[320,120,'তালাইমারী']
            ].map(([x,y,n],i)=>(
              <g key={i}>
                <circle cx={x} cy={y} r="5" fill="#065f46"/>
                <text x={x} y={(y as number)-10} textAnchor="middle" fontSize="11" fill="#065f46" fontWeight="600">{n}</text>
              </g>
            ))}
          </svg>

          {/* floating bubbles */}
          <div className="absolute top-2 right-0 bg-white rounded-xl shadow px-3 py-2 text-sm floaty">
            🟢 কানেক্টেড · বোয়ালিয়া ↔ রাজশাহী ইউ
          </div>
          <div className="absolute bottom-16 left-0 bg-white rounded-xl shadow px-3 py-2 text-sm floaty" style={{animationDelay:'1s'}}>
            আসসালামু আলাইকুম 👋
          </div>
          <div className="absolute bottom-2 right-4 bg-white rounded-xl shadow px-3 py-2 text-sm floaty" style={{animationDelay:'2s'}}>
            হিমসাগর খেয়েছেন? 🥭
          </div>
          <div className="absolute top-24 right-8 bg-emerald-700 text-white rounded-full px-3 py-1 text-xs shadow">
            🔒 প্রাইভেট · শুধু টেক্সট
          </div>
        </div>
      </div>

      {/* footer */}
      <div className="border-t border-emerald-100 py-4 text-center text-sm text-gray-500">
        About · Help · Feedback · Updates · Terms · Privacy &nbsp;·&nbsp; Made with ❤️ in Rajshahi
      </div>
    </div>
  );
}