// ─── Help Page ────────────────────────────────────────────────────────────────
// Sections: FAQ (accordion), Contact Support, About MindBridge AI.

import { useState } from 'react';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

// ─── FAQ data ─────────────────────────────────────────────────────────────────

const FAQ_EN = [
  {
    q: 'What is MindBridge AI?',
    a: 'MindBridge AI is a bilingual mental wellness platform that helps you track your mood, chat with an AI companion, and discover personalised wellness recommendations — all in English and Hindi.',
  },
  {
    q: 'Is my data private and secure?',
    a: 'Yes. All data is encrypted in transit and at rest. Your conversations and mood entries are never shared with third parties without your explicit consent.',
  },
  {
    q: 'How does the mood tracker work?',
    a: 'You can log a mood score (1–5) with optional notes each day. Over time the analytics page will show trends and patterns to help you understand your emotional wellbeing.',
  },
  {
    q: 'Can I use the app in Hindi?',
    a: 'Absolutely. Toggle the language switch in the top navbar or in Settings → Language to switch between English and Hindi at any time.',
  },
  {
    q: 'What should I do in a mental health crisis?',
    a: 'If you are in immediate danger, call emergency services (112 in India). For mental health support, the iCall helpline is available at 9152987821. MindBridge AI is a wellness tool, not a replacement for professional care.',
  },
  {
    q: 'How do I change my profile picture?',
    a: 'Go to Profile → Change Photo. Select a JPG, PNG, or WebP image under 5 MB. The new picture is uploaded to secure storage and saved to your profile automatically.',
  },
  {
    q: 'Will the AI Chatbot be available soon?',
    a: 'Yes! The AI Chat feature is planned for Phase 5. It will use a multilingual model trained on mental wellness conversations to provide empathetic, context-aware responses.',
  },
];

const FAQ_HI = [
  {
    q: 'MindBridge AI क्या है?',
    a: 'MindBridge AI एक द्विभाषी मानसिक स्वास्थ्य प्लेटफ़ॉर्म है जो आपको मूड ट्रैक करने, AI साथी से बात करने और व्यक्तिगत वेलनेस सुझाव पाने में मदद करता है — अंग्रेजी और हिंदी दोनों में।',
  },
  {
    q: 'क्या मेरा डेटा सुरक्षित है?',
    a: 'हाँ। सभी डेटा ट्रांसमिशन और स्टोरेज में एन्क्रिप्टेड है। आपकी बातचीत और मूड प्रविष्टियाँ आपकी स्पष्ट सहमति के बिना किसी तीसरे पक्ष के साथ साझा नहीं की जाती हैं।',
  },
  {
    q: 'मूड ट्रैकर कैसे काम करता है?',
    a: 'आप हर दिन 1–5 के बीच मूड स्कोर और वैकल्पिक नोट्स दर्ज कर सकते हैं। समय के साथ एनालिटिक्स पेज आपके भावनात्मक पैटर्न दिखाएगा।',
  },
  {
    q: 'हिंदी में कैसे उपयोग करें?',
    a: 'नेवबार में भाषा टॉगल या सेटिंग्स → भाषा में जाकर कभी भी English और हिंदी के बीच स्विच करें।',
  },
  {
    q: 'मानसिक स्वास्थ्य संकट में क्या करें?',
    a: 'यदि आप तत्काल खतरे में हैं, तो आपातकालीन सेवाओं को कॉल करें (भारत में 112)। मानसिक स्वास्थ्य सहायता के लिए iCall हेल्पलाइन 9152987821 पर उपलब्ध है।',
  },
  {
    q: 'प्रोफ़ाइल फ़ोटो कैसे बदलें?',
    a: 'प्रोफ़ाइल → फ़ोटो बदलें पर जाएं। 5 MB से छोटी JPG, PNG या WebP छवि चुनें। नई तस्वीर स्वचालित रूप से सहेजी जाएगी।',
  },
];

// ─── Accordion item ───────────────────────────────────────────────────────────

const AccordionItem = ({ q, a, open, onToggle }: {
  q: string; a: string; open: boolean; onToggle: () => void;
}) => (
  <div className="border-b border-slate-100 dark:border-slate-700/60 last:border-0">
    <button
      onClick={onToggle}
      className="flex w-full items-center justify-between gap-4 py-4 text-left"
      aria-expanded={open}
    >
      <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{q}</span>
      <svg
        className={cn('h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200', open && 'rotate-180')}
        fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>
    <div className={cn(
      'overflow-hidden transition-all duration-200',
      open ? 'max-h-96 pb-4' : 'max-h-0',
    )}>
      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{a}</p>
    </div>
  </div>
);

// ─── Section card ─────────────────────────────────────────────────────────────

const SectionCard = ({ title, icon, children }: {
  title: string; icon: string; children: React.ReactNode;
}) => (
  <div className={cn(
    'rounded-2xl border p-6',
    'bg-white dark:bg-slate-800/60 border-slate-100 dark:border-slate-700/60',
  )}>
    <div className="mb-5 flex items-center gap-3">
      <span className="text-2xl" aria-hidden="true">{icon}</span>
      <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
    </div>
    {children}
  </div>
);

// ─── Contact card ─────────────────────────────────────────────────────────────

const ContactCard = ({ icon, label, value, href }: {
  icon: string; label: string; value: string; href?: string;
}) => (
  <div className={cn(
    'flex items-start gap-4 rounded-xl border p-4',
    'border-slate-100 dark:border-slate-700/60',
    'bg-slate-50 dark:bg-slate-900/40',
  )}>
    <span className="text-2xl shrink-0" aria-hidden="true">{icon}</span>
    <div className="min-w-0">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
      {href ? (
        <a href={href} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline break-all">
          {value}
        </a>
      ) : (
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 break-all">{value}</p>
      )}
    </div>
  </div>
);

// ─── Page ─────────────────────────────────────────────────────────────────────

export const HelpPage = () => {
  const { isHindi } = useLanguage();
  const faqs = isHindi ? FAQ_HI : FAQ_EN;
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const toggle = (i: number) => setOpenIdx((prev) => (prev === i ? null : i));

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          {isHindi ? 'सहायता' : 'Help & Support'}
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {isHindi
            ? 'अक्सर पूछे जाने वाले प्रश्न, सहायता और MindBridge AI के बारे में जानकारी'
            : 'Frequently asked questions, contact support, and about MindBridge AI'}
        </p>
      </div>

      {/* FAQ */}
      <SectionCard title={isHindi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions'} icon="🙋">
        {faqs.map((item, i) => (
          <AccordionItem
            key={i}
            q={item.q}
            a={item.a}
            open={openIdx === i}
            onToggle={() => toggle(i)}
          />
        ))}
      </SectionCard>

      {/* Contact Support */}
      <SectionCard title={isHindi ? 'सहायता से संपर्क करें' : 'Contact Support'} icon="📬">
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-400">
          {isHindi
            ? 'हम 24–48 घंटों के भीतर उत्तर देते हैं।'
            : 'Our team typically responds within 24–48 hours.'}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <ContactCard
            icon="✉️"
            label={isHindi ? 'ईमेल' : 'Email'}
            value="support@mindbridge.ai"
            href="mailto:support@mindbridge.ai"
          />
          <ContactCard
            icon="🐛"
            label={isHindi ? 'बग रिपोर्ट' : 'Bug Report'}
            value="github.com/mindbridge-ai/issues"
            href="https://github.com/mindbridge-ai/issues"
          />
          <ContactCard
            icon="💬"
            label={isHindi ? 'Discord' : 'Community Discord'}
            value="discord.gg/mindbridge"
            href="https://discord.gg/mindbridge"
          />
          <ContactCard
            icon="🆘"
            label={isHindi ? 'संकट हेल्पलाइन' : 'Crisis Helpline (India)'}
            value="iCall: 9152987821"
            href="tel:9152987821"
          />
        </div>
      </SectionCard>

      {/* About */}
      <SectionCard title={isHindi ? 'MindBridge AI के बारे में' : 'About MindBridge AI'} icon="🧠">
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          <p>
            {isHindi
              ? 'MindBridge AI एक द्विभाषी मानसिक स्वास्थ्य प्लेटफ़ॉर्म है जो भारतीय उपयोगकर्ताओं के लिए बनाया गया है। हमारा लक्ष्य मानसिक स्वास्थ्य देखभाल को सुलभ, सांस्कृतिक रूप से संवेदनशील और प्रभावी बनाना है।'
              : 'MindBridge AI is a bilingual mental wellness platform built for Indian users. Our mission is to make mental health care accessible, culturally sensitive, and effective through technology.'}
          </p>
          <p>
            {isHindi
              ? 'हम AI-संचालित चैट, मूड ट्रैकिंग और व्यक्तिगत वेलनेस सिफारिशों के माध्यम से उपयोगकर्ताओं को उनके मानसिक स्वास्थ्य यात्रा में सहायता करते हैं।'
              : 'We support users on their mental wellness journey through AI-powered chat, mood tracking, and personalised wellness recommendations — all available in both English and Hindi.'}
          </p>

          <div className="grid gap-3 sm:grid-cols-3 pt-2">
            {[
              { label: isHindi ? 'संस्करण' : 'Version',    value: '1.0.0 (Phase 4)' },
              { label: isHindi ? 'लाइसेंस' : 'License',    value: 'MIT' },
              { label: isHindi ? 'निर्मित' : 'Built with', value: 'React + Firebase' },
            ].map(({ label, value }) => (
              <div key={label} className={cn(
                'rounded-xl border p-3 text-center',
                'border-slate-100 dark:border-slate-700/60',
                'bg-slate-50 dark:bg-slate-900/40',
              )}>
                <p className="text-[10px] font-medium uppercase tracking-wide text-slate-400 dark:text-slate-500">{label}</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800 dark:text-slate-200">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </SectionCard>

    </div>
  );
};
