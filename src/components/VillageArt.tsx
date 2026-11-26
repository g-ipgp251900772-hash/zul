import React from 'react';
import { BadgeId } from '../types/game';
import { DengarButton } from './AudioControls';

export const CikguBestariSvg: React.FC<{
  mood?: 'happy' | 'thinking' | 'celebrating' | 'encouraging';
  className?: string;
}> = ({ mood = 'happy', className = 'w-24 h-24' }) => {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`${className} ${mood === 'celebrating' ? 'animate-owl-hop' : 'animate-float'}`}
      role="img"
      aria-label="Maskot Cikgu Bestari si burung hantu detektif"
    >
      {/* Bayang lembut */}
      <ellipse cx="60" cy="110" rx="30" ry="6" fill="#CBD5E1" opacity="0.55" />
      {/* Badan burung hantu */}
      <ellipse cx="60" cy="70" rx="33" ry="35" fill="#92400E" />
      <ellipse cx="60" cy="76" rx="23" ry="25" fill="#FEF3C7" />
      {/* Corak bulu dada */}
      <path d="M50 72 Q55 77 60 72 Q65 77 70 72" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M48 82 Q54 87 60 82 Q66 87 72 82" stroke="#D97706" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* Sayap kiri & kanan */}
      <ellipse
        cx="27"
        cy="72"
        rx="10"
        ry="21"
        transform={mood === 'celebrating' ? 'rotate(-32 27 72)' : 'rotate(12 27 72)'}
        fill="#78350F"
      />
      <ellipse
        cx="93"
        cy="72"
        rx="10"
        ry="21"
        transform={mood === 'celebrating' ? 'rotate(32 93 72)' : 'rotate(-12 93 72)'}
        fill="#78350F"
      />
      {/* Kepala */}
      <circle cx="60" cy="45" r="27" fill="#B45309" />
      {/* Topi Detektif */}
      <path d="M33 28 Q60 10 87 28 Z" fill="#0284C7" />
      <rect x="28" y="25" width="64" height="7" rx="3.5" fill="#0369A1" />
      <circle cx="60" cy="16" r="4" fill="#FACC15" />
      {/* Mata & cermin mata */}
      <circle cx="48" cy="46" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
      <circle cx="72" cy="46" r="11" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2.5" />
      <line x1="59" y1="46" x2="61" y2="46" stroke="#0F172A" strokeWidth="3" />
      <circle cx={mood === 'thinking' ? '50' : '49'} cy="46" r="5" fill="#0F172A" />
      <circle cx={mood === 'thinking' ? '74' : '71'} cy="46" r="5" fill="#0F172A" />
      <circle cx="47" cy="44" r="1.8" fill="#FFFFFF" />
      <circle cx="69" cy="44" r="1.8" fill="#FFFFFF" />
      {/* Paruh & senyuman */}
      <polygon points="55,53 65,53 60,61" fill="#F59E0B" stroke="#B45309" strokeWidth="1" />
      {/* Kanta pembesar di sayap kanan */}
      <circle cx="98" cy="56" r="9" fill="#E0F2FE" stroke="#0369A1" strokeWidth="3" />
      <line x1="92" y1="63" x2="86" y2="73" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      {/* Kaki */}
      <path d="M46 103 L42 109 M49 103 L49 109 M52 103 L55 109" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 103 L65 109 M71 103 L71 109 M74 103 L78 109" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
};

export const CikguBestariGuide: React.FC<{
  message: string;
  mood?: 'happy' | 'thinking' | 'celebrating' | 'encouraging';
  speechRate?: number;
  title?: string;
}> = ({ message, mood = 'happy', speechRate = 0.95, title = 'Cikgu Bestari berkata:' }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 bg-white border border-sky-200 rounded-3xl p-4 sm:p-5 shadow-sm">
      <div className="shrink-0">
        <CikguBestariSvg mood={mood} className="w-20 h-20 sm:w-24 sm:h-24" />
      </div>
      <div className="flex-1 text-center sm:text-left space-y-2">
        <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
          <span className="font-display text-base font-bold text-sky-900">{title}</span>
          <DengarButton text={message} speechRate={speechRate} label="Dengar" />
        </div>
        <p className="text-slate-800 text-base leading-relaxed">{message}</p>
      </div>
    </div>
  );
};

export const DetectiveAvatarSvg: React.FC<{
  avatarId: string;
  className?: string;
}> = ({ avatarId, className = 'w-14 h-14' }) => {
  const palette: Record<string, { fur: string; ear: string; belly: string; hat: string; label: string }> = {
    harimau: { fur: '#FB923C', ear: '#EA580C', belly: '#FEF3C7', hat: '#0284C7', label: 'Avatar Detektif Harimau' },
    kancil: { fur: '#D97706', ear: '#92400E', belly: '#FDE68A', hat: '#16A34A', label: 'Avatar Detektif Kancil' },
    enggang: { fur: '#1E293B', ear: '#F59E0B', belly: '#FFFFFF', hat: '#EA580C', label: 'Avatar Detektif Enggang' },
    penyu: { fur: '#0D9488', ear: '#115E59', belly: '#CCFBF1', hat: '#EAB308', label: 'Avatar Detektif Penyu' },
    orangutan: { fur: '#B45309', ear: '#78350F', belly: '#FDBA74', hat: '#0284C7', label: 'Avatar Detektif Orangutan' },
    beruang: { fur: '#4338CA', ear: '#312E81', belly: '#FDE047', hat: '#16A34A', label: 'Avatar Detektif Beruang Madu' },
  };
  const p = palette[avatarId] ?? palette.kancil;

  return (
    <svg viewBox="0 0 80 80" className={className} role="img" aria-label={p.label}>
      <circle cx="40" cy="40" r="38" fill="#F1F5F9" />
      <circle cx="20" cy="24" r="9" fill={p.ear} />
      <circle cx="60" cy="24" r="9" fill={p.ear} />
      <circle cx="40" cy="44" r="24" fill={p.fur} />
      <ellipse cx="40" cy="51" rx="14" ry="11" fill={p.belly} />
      {/* Topi detektif kecil */}
      <path d="M22 25 Q40 12 58 25 Z" fill={p.hat} />
      <rect x="18" y="23" width="44" height="5" rx="2.5" fill="#0F172A" opacity="0.85" />
      {/* Mata */}
      <circle cx="32" cy="40" r="4" fill="#0F172A" />
      <circle cx="48" cy="40" r="4" fill="#0F172A" />
      <circle cx="30.8" cy="38.8" r="1.4" fill="#FFFFFF" />
      <circle cx="46.8" cy="38.8" r="1.4" fill="#FFFFFF" />
      {/* Hidung & senyuman */}
      <ellipse cx="40" cy="47" rx="4" ry="3" fill="#0F172A" />
      <path d="M34 53 Q40 58 46 53" stroke="#0F172A" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    </svg>
  );
};

export const BadgeMedalSvg: React.FC<{ badgeId: BadgeId; unlocked: boolean; className?: string }> = ({
  badgeId,
  unlocked,
  className = 'w-14 h-14',
}) => {
  const colors: Record<BadgeId, { rim: string; center: string }> = {
    pemerhati_tajam: { rim: '#0284C7', center: '#38BDF8' },
    detektif_tersurat: { rim: '#16A34A', center: '#4ADE80' },
    pakar_tersirat: { rim: '#0D9488', center: '#2DD4BF' },
    hati_penyayang: { rim: '#EA580C', center: '#FB923C' },
    pembaiki_hebat: { rim: '#7C3AED', center: '#A78BFA' },
    juara_kampung: { rim: '#D97706', center: '#FACC15' },
  };
  const c = colors[badgeId];

  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label={`Lencana ${badgeId}`}
    >
      <polygon points="22,42 16,60 28,54" fill={unlocked ? '#EF4444' : '#CBD5E1'} />
      <polygon points="42,42 48,60 36,54" fill={unlocked ? '#DC2626' : '#CBD5E1'} />
      <circle cx="32" cy="28" r="21" fill={unlocked ? c.rim : '#E2E8F0'} />
      <circle cx="32" cy="28" r="16" fill={unlocked ? c.center : '#F1F5F9'} />
      <polygon
        points="32,16 35.5,23.5 43.5,24.5 37.5,30 39,38 32,34 25,38 26.5,30 20.5,24.5 28.5,23.5"
        fill={unlocked ? '#FEF9C3' : '#CBD5E1'}
      />
    </svg>
  );
};

export const SituationSceneSvg: React.FC<{
  type: 'jiran' | 'gotong' | 'warga_emas' | 'rakan' | 'kebersihan';
}> = ({ type }) => {
  return (
    <svg viewBox="0 0 260 150" className="w-full h-36 rounded-2xl bg-sky-50 border border-sky-100" aria-hidden="true">
      {/* Langit & Rumput */}
      <rect width="260" height="105" fill="#E0F2FE" />
      <circle cx="225" cy="28" r="16" fill="#FDE047" />
      <rect y="102" width="260" height="48" fill="#86EFAC" />

      {type === 'jiran' && (
        <>
          <rect x="24" y="45" width="76" height="60" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
          <polygon points="18,48 62,18 106,48" fill="#EA580C" />
          <rect x="52" y="72" width="20" height="33" fill="#92400E" />
          {/* Mak Cik Siti & Amir */}
          <circle cx="145" cy="70" r="12" fill="#FDBA74" />
          <path d="M133 84 L157 84 L161 118 L129 118 Z" fill="#0284C7" />
          <circle cx="195" cy="76" r="11" fill="#FDBA74" />
          <path d="M185 88 L205 88 L208 118 L182 118 Z" fill="#16A34A" />
          {/* Beg barang */}
          <rect x="163" y="92" width="18" height="18" rx="3" fill="#F59E0B" />
          <path d="M167 92 Q172 84 177 92" stroke="#78350F" strokeWidth="2" fill="none" />
        </>
      )}

      {type === 'gotong' && (
        <>
          <rect x="85" y="40" width="90" height="62" rx="4" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
          <polygon points="75,42 130,14 185,42" fill="#0EA5E9" />
          {/* 3 penduduk bekerja */}
          <circle cx="52" cy="78" r="10" fill="#FDBA74" />
          <rect x="44" y="88" width="16" height="24" rx="4" fill="#EA580C" />
          <line x1="62" y1="90" x2="78" y2="112" stroke="#78350F" strokeWidth="3" />
          <circle cx="206" cy="78" r="10" fill="#FDBA74" />
          <rect x="198" y="88" width="16" height="24" rx="4" fill="#16A34A" />
          <circle cx="192" cy="108" r="8" fill="#334155" />
        </>
      )}

      {type === 'warga_emas' && (
        <>
          <rect y="106" width="260" height="32" fill="#475569" />
          <rect x="55" y="114" width="26" height="10" fill="#FFFFFF" />
          <rect x="105" y="114" width="26" height="10" fill="#FFFFFF" />
          <rect x="155" y="114" width="26" height="10" fill="#FFFFFF" />
          {/* Datuk Tan & Mei Ling */}
          <circle cx="110" cy="68" r="11" fill="#FDE68A" />
          <rect x="100" y="80" width="20" height="30" rx="4" fill="#0D9488" />
          <line x1="95" y1="90" x2="90" y2="115" stroke="#78350F" strokeWidth="3" />
          <circle cx="145" cy="74" r="10" fill="#FDBA74" />
          <rect x="136" y="85" width="18" height="26" rx="4" fill="#EC4899" />
          <line x1="120" y1="92" x2="136" y2="92" stroke="#FDBA74" strokeWidth="4" strokeLinecap="round" />
        </>
      )}

      {type === 'rakan' && (
        <>
          {/* Basikal tumbang */}
          <circle cx="88" cy="112" r="13" fill="none" stroke="#0F172A" strokeWidth="3" />
          <circle cx="124" cy="114" r="13" fill="none" stroke="#0F172A" strokeWidth="3" />
          <line x1="88" y1="112" x2="112" y2="100" stroke="#EF4444" strokeWidth="3.5" />
          {/* Buku bertaburan */}
          <rect x="144" y="112" width="18" height="11" rx="2" fill="#38BDF8" transform="rotate(-12 144 112)" />
          <rect x="168" y="116" width="18" height="11" rx="2" fill="#FACC15" transform="rotate(8 168 116)" />
          {/* Adam membantu Danish */}
          <circle cx="152" cy="72" r="11" fill="#FDBA74" />
          <rect x="142" y="84" width="20" height="26" rx="4" fill="#0284C7" />
          <circle cx="192" cy="68" r="11" fill="#FDBA74" />
          <rect x="182" y="80" width="20" height="28" rx="4" fill="#16A34A" />
        </>
      )}

      {type === 'kebersihan' && (
        <>
          {/* 3 Tong kitar semula */}
          <rect x="55" y="74" width="28" height="38" rx="4" fill="#0284C7" />
          <rect x="92" y="74" width="28" height="38" rx="4" fill="#92400E" />
          <rect x="129" y="74" width="28" height="38" rx="4" fill="#EA580C" />
          {/* Siti mengutip botol */}
          <circle cx="195" cy="70" r="11" fill="#FDBA74" />
          <rect x="185" y="82" width="20" height="28" rx="4" fill="#16A34A" />
          <rect x="171" y="92" width="8" height="15" rx="3" fill="#38BDF8" />
        </>
      )}
    </svg>
  );
};

export const IcebergDiagramSvg: React.FC = () => {
  return (
    <svg
      viewBox="0 0 420 260"
      className="w-full max-w-xl mx-auto rounded-3xl border border-sky-200 bg-gradient-to-b from-sky-100 to-sky-200"
      role="img"
      aria-label="Gambar rajah Gunung Ais: Tersurat di atas air, Tersirat di bawah air"
    >
      {/* Langit & Laut */}
      <rect width="420" height="105" fill="#E0F2FE" />
      <rect y="105" width="420" height="155" fill="#0369A1" />
      <path
        d="M0 105 Q35 97 70 105 T140 105 T210 105 T280 105 T350 105 T420 105 L420 120 L0 120 Z"
        fill="#38BDF8"
        className="animate-wave"
      />
      {/* Puncak Gunung Ais (Tersurat) */}
      <polygon points="150,105 188,36 228,54 252,105" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="2" />
      {/* Badan Bawah Air (Tersirat) */}
      <polygon points="150,105 252,105 288,165 254,240 162,235 124,160" fill="#7DD3FC" opacity="0.88" />
      <polygon points="195,105 252,105 288,165 254,240 205,238" fill="#38BDF8" opacity="0.65" />

      {/* Label Tersurat */}
      <rect x="16" y="24" width="142" height="58" rx="12" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2" />
      <text x="87" y="47" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0369A1">
        TERSURAT
      </text>
      <text x="87" y="67" textAnchor="middle" fontSize="11.5" fill="#334155">
        Jelas dilihat dalam teks
      </text>
      <line x1="158" y1="53" x2="180" y2="60" stroke="#0284C7" strokeWidth="2" strokeDasharray="4 3" />

      {/* Label Tersirat */}
      <rect x="16" y="152" width="146" height="66" rx="12" fill="#0F172A" opacity="0.86" />
      <text x="89" y="176" textAnchor="middle" fontSize="14" fontWeight="700" fill="#FACC15">
        TERSIRAT
      </text>
      <text x="89" y="195" textAnchor="middle" fontSize="11" fill="#E2E8F0">
        Tersembunyi di sebalik
      </text>
      <text x="89" y="209" textAnchor="middle" fontSize="11" fill="#E2E8F0">
        petunjuk &amp; tafsiran
      </text>
      <line x1="162" y1="184" x2="195" y2="184" stroke="#FACC15" strokeWidth="2" strokeDasharray="4 3" />
    </svg>
  );
};

export const NeighborStormSvg: React.FC = () => {
  return (
    <svg
      viewBox="0 0 360 170"
      className="w-full rounded-2xl border border-emerald-200 bg-sky-100"
      role="img"
      aria-label="Ilustrasi halaman rumah jiran selepas ribut dengan daun kering dan ranting"
    >
      <rect width="360" height="115" fill="#E0F2FE" />
      <circle cx="310" cy="34" r="20" fill="#FDE047" />
      <rect y="112" width="360" height="58" fill="#86EFAC" />
      {/* Rumah Mak Cik Aminah */}
      <rect x="40" y="55" width="110" height="62" rx="4" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
      <polygon points="28,57 95,20 162,57" fill="#EA580C" />
      <rect x="82" y="80" width="24" height="37" fill="#92400E" />
      {/* Pasu tumbang & ranting */}
      <ellipse cx="205" cy="136" rx="14" ry="8" fill="#B45309" />
      <path d="M225 138 L260 130 M240 134 L252 142" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="285" cy="144" rx="10" ry="5" fill="#D97706" />
      <ellipse cx="172" cy="146" rx="9" ry="4" fill="#CA8A04" />
      {/* Mak Cik Aminah */}
      <circle cx="170" cy="86" r="11" fill="#FDBA74" />
      <path d="M158 98 L182 98 L186 128 L154 128 Z" fill="#0284C7" />
    </svg>
  );
};
