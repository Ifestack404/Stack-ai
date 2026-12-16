import { useEffect, useRef, useState } from 'react'

const WHATSAPP = 'https://wa.me/2348055246808'
const PORTFOLIO = 'https://ifeoluwaportfolio-ten.vercel.app/contact'

// Demo knowledge bases. In a client build this is trained on the business's
// real prices, hours, policies and documents, and powered by an AI API.
const BUSINESSES = {
  restaurant: {
    label: '🍽️ Restaurant',
    name: 'Mama T Kitchen',
    botName: 'Tola',
    accent: '#ff7a1a',
    greeting: "Hi! I'm Tola from Mama T Kitchen 👋 Ask me about our menu, prices, delivery or opening hours.",
    suggestions: ['Show me the menu', 'Do you deliver?', 'Opening hours?', 'Book a table'],
    faqs: [
      { keys: ['menu', 'food', 'eat', 'dish', 'rice', 'chicken'], answer: "Today's favourites:\n• Jollof rice + chicken — ₦3,500\n• Fried rice + turkey — ₦4,000\n• Egusi + pounded yam — ₦4,500\n• Small chops platter — ₦6,000\nWant me to take your order?" },
      { keys: ['deliver', 'delivery', 'dispatch', 'ship'], answer: 'Yes, we deliver within Lagos in 45–60 minutes. Delivery is ₦1,000–₦2,000 depending on your area, and free on orders above ₦20,000. Send your address and I will confirm your fee.' },
      { keys: ['open', 'hour', 'close', 'time'], answer: 'We are open every day, 8am–10pm. Kitchen last orders at 9:30pm.' },
      { keys: ['book', 'table', 'reservation', 'reserve'], answer: 'I can book a table for you. How many people, and what day/time? Or tap WhatsApp below and the team will confirm instantly.' },
      { keys: ['price', 'cost', 'how much', 'pay'], answer: 'Most meals are ₦3,500–₦6,000. We accept bank transfer, card and Paystack. Want the full price list?' },
      { keys: ['where', 'location', 'address', 'located'], answer: 'We are at 14 Allen Avenue, Ikeja, Lagos. Parking is available in front.' },
    ],
  },
  salon: {
    label: '💇 Salon & Spa',
    name: 'Glow Studio',
    botName: 'Glow',
    accent: '#e75480',
    greeting: "Hello beautiful! I'm Glow from Glow Studio ✨ Ask me about services, prices or booking an appointment.",
    suggestions: ['Price list', 'Book appointment', 'Do you do braids?', 'Opening hours?'],
    faqs: [
      { keys: ['price', 'cost', 'how much', 'list'], answer: 'Our price list:\n• Knotless braids — from ₦25,000\n• Wig install — ₦15,000\n• Manicure + pedicure — ₦12,000\n• Facial glow treatment — ₦20,000\nWhich service are you interested in?' },
      { keys: ['book', 'appointment', 'schedule', 'slot'], answer: 'I can book you in. Which service, and what day works for you? Weekends fill up fast, so earlier is better.' },
      { keys: ['braid', 'hair', 'wig', 'install'], answer: 'Yes! Braids, wig installs, revamping and styling. Knotless braids start at ₦25,000 including extensions. Want to see available slots this week?' },
      { keys: ['open', 'hour', 'close', 'time'], answer: 'We are open Tuesday–Sunday, 9am–8pm. Closed on Mondays for restocking and training.' },
      { keys: ['where', 'location', 'address', 'located'], answer: 'Find us at 22 Admiralty Way, Lekki Phase 1, Lagos.' },
      { keys: ['pay', 'transfer', 'card', 'deposit'], answer: 'We accept transfer, card and Paystack. A 30% deposit confirms your appointment and is deducted from your total.' },
    ],
  },
  store: {
    label: '🛍️ Online Store',
    name: 'ShopNaija Store',
    botName: 'Shoppy',
    accent: '#0e9594',
    greeting: "Welcome to ShopNaija! I'm Shoppy 🛍️ Ask me about products, prices, delivery or returns.",
    suggestions: ['What do you sell?', 'Delivery to Abuja?', 'Return policy?', 'How do I pay?'],
    faqs: [
      { keys: ['sell', 'product', 'stock', 'available', 'buy'], answer: 'We sell sneakers, bags, watches and streetwear. Best sellers right now: Air-style sneakers ₦45,000, mini tote bag ₦18,500, smart watch ₦32,000. What are you looking for?' },
      { keys: ['deliver', 'delivery', 'ship', 'abuja', 'lagos'], answer: 'Lagos delivery: same/next day, ₦1,500. Abuja and other states: 2–4 days, ₦3,500. Pay on delivery is available in Lagos.' },
      { keys: ['return', 'refund', 'exchange'], answer: 'You can return or exchange within 7 days if the item is unused and in original packaging. Refunds land within 48 hours of us receiving it.' },
      { keys: ['pay', 'payment', 'transfer', 'card', 'paystack'], answer: 'Pay securely with card or transfer via Paystack, or pay on delivery in Lagos. No hidden charges.' },
      { keys: ['discount', 'promo', 'offer', 'sale'], answer: 'This week: 10% off orders above ₦50,000 with code STACK10. Want me to help you pick something?' },
      { keys: ['where', 'location', 'address', 'located'], answer: 'We are online-first, with pickup available at Yaba, Lagos by appointment.' },
    ],
  },
}

const GENERIC = [
  { keys: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'], answer: null }, // greeting handled per business
  { keys: ['human', 'agent', 'person', 'whatsapp', 'call', 'talk to'], answer: 'Of course — a human can take it from here. Tap the WhatsApp button below and the team will reply right away.' },
  { keys: ['thank', 'thanks', 'great', 'nice', 'okay', 'ok'], answer: 'You are welcome! Anything else I can help with?' },
  { keys: ['bye', 'goodbye'], answer: 'Thanks for stopping by! We hope to serve you soon 👋' },
]

function answerFor(business, text) {
  const lower = ` ${text.toLowerCase()} `
  for (const faq of business.faqs) {
    if (faq.keys.some((key) => lower.includes(key))) return faq.answer
  }
  for (const item of GENERIC) {
    if (item.keys.some((key) => lower.includes(key))) return item.answer || business.greeting
  }
  return `Good question! I don't have that answer yet, but the ${business.name} team does. Tap WhatsApp below and a human will reply in minutes — or ask me about prices, hours or delivery.`
}

function ChatDemo() {
  const [industry, setIndustry] = useState('restaurant')
  const business = BUSINESSES[industry]
  const [messages, setMessages] = useState([{ from: 'bot', text: BUSINESSES.restaurant.greeting }])
  const now = () => new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [lead, setLead] = useState(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const switchIndustry = (key) => {
    setIndustry(key)
    setLead(null)
    setMessages([{ from: 'bot', text: BUSINESSES[key].greeting, time: now() }])
  }

  const send = (raw) => {
    const text = (raw ?? input).trim()
    if (!text || typing) return
    setInput('')
    setMessages((prev) => [...prev, { from: 'user', text, time: now() }])
    setTyping(true)
    const reply = answerFor(business, text)
    window.setTimeout(() => {
      setTyping(false)
      setMessages((prev) => [...prev, { from: 'bot', text: reply, time: now(), card: /book|order|appointment|table/i.test(text) ? 'confirm' : null }])
      // Lead capture moment: after a buying-intent answer, ask for contact.
      if (/book|order|price|deliver|appointment/i.test(text) && !lead) {
        window.setTimeout(() => {
          setMessages((prev) => [
            ...prev,
            { from: 'bot', text: 'Want me to save your details so the team can follow up? Drop your name and phone number below 👇', time: now() },
          ])
          setLead('asking')
        }, 700)
      }
    }, 900 + Math.random() * 600)
  }

  return (
    <div className="demo" style={{ '--vertical-accent': business.accent }}>
      <div className="demo__switch" role="tablist" aria-label="Choose a demo business">
        {Object.entries(BUSINESSES).map(([key, item]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={industry === key}
            className={industry === key ? 'is-active' : ''}
            onClick={() => switchIndustry(key)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="phone">
        <div className="phone__header">
          <span className="phone__back" aria-hidden="true">‹</span>
          <span className="phone__avatar">{business.botName[0]}<i className="dot" /></span>
          <div>
            <strong>{business.name}</strong>
            <small>{typing ? 'typing…' : 'Online · replies instantly'}</small>
          </div>
          <span className="phone__icons" aria-hidden="true">📞 ⋮</span>
        </div>

        <div className="phone__messages" ref={scrollRef}>
          {messages.map((message, i) => (
            <div key={i} className={`bubble bubble--${message.from}`}>
              {message.text.split('\n').map((line, j) => (
                <span key={j}>{line}{j < message.text.split('\n').length - 1 && <br />}</span>
              ))}
              {message.card === 'confirm' && (
                <span className="bubble__card">
                  <strong>✓ Request received</strong>
                  <small>{business.name} will confirm shortly</small>
                </span>
              )}
              <span className="bubble__meta">
                {message.time} {message.from === 'user' && <em>✓✓ Seen</em>}
              </span>
            </div>
          ))}
          {typing && (
            <div className="bubble bubble--bot bubble--typing" aria-label="Bot is typing">
              <i /><i /><i />
            </div>
          )}
        </div>

        <div className="phone__suggestions">
          {business.suggestions.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => send(suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>

        <form
          className="phone__input"
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${business.name}…`}
            aria-label="Type a message"
          />
          <button type="submit" aria-label="Send message">➤</button>
        </form>
      </div>

      <div className="float-card float-card--a" aria-hidden="true">⭐⭐⭐⭐⭐<strong>“Replied in 8 seconds”</strong><small>Happy customer</small></div>
      <div className="float-card float-card--b" aria-hidden="true">🎯<strong>New lead captured</strong><small>Name + phone saved</small></div>
      <a className="demo__whatsapp" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
        💬 Human handoff: continue on WhatsApp
      </a>
      <p className="demo__note">
        Live demo with a sample knowledge base. A client build is trained on your real
        prices, hours and policies, powered by an AI API, and embedded on your website,
        WhatsApp or Instagram.
      </p>
    </div>
  )
}

export default function App() {
  return (
    <main>
      <header className="nav">
        <span className="nav__logo">Stack<span>Chat</span> AI</span>
        <a href={PORTFOLIO} className="btn btn--small">Get this for my business</a>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow">AI chatbot for businesses · Demo by IFE STACK</p>
          <h1>Your front desk, answering in <em>seconds</em> — even at 11pm.</h1>
          <p className="hero__lead">
            StackChat answers price, delivery and booking questions on your website or
            WhatsApp, captures the customer's details, and hands over to a human when
            it matters. Try the live demo — pick a business and chat with it.
          </p>
          <ul className="hero__points">
            <li>✓ Replies in seconds, 24/7 — no missed customers</li>
            <li>✓ Trained on your prices, hours and policies</li>
            <li>✓ Captures name + phone number as leads</li>
            <li>✓ WhatsApp handoff when a human is needed</li>
          </ul>
          <div className="hero__actions">
            <a href={PORTFOLIO} className="btn">Start a Project</a>
            <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
              WhatsApp IFE STACK
            </a>
          </div>
          <dl className="hero__stats">
            <div><dt>Reply time</dt><dd>~2 sec</dd></div>
            <div><dt>Availability</dt><dd>24/7</dd></div>
            <div><dt>Setup</dt><dd>2–4 weeks</dd></div>
          </dl>
        </div>
        <ChatDemo />
      </section>

      <section className="features">
        <h2>What it does for your business</h2>
        <div className="features__grid">
          {[
            ['⚡ Instant answers', 'Menu, prices, delivery, opening hours — answered the moment a customer asks, day or night.'],
            ['🎯 Lead capture', 'When a customer shows buying intent, the bot collects their name and number for follow-up.'],
            ['🧠 Trained on your business', 'Your real prices, policies and documents — not generic replies. Updated whenever your business changes.'],
            ['💬 WhatsApp handoff', 'Complex or sensitive chats move to your WhatsApp with the conversation context, so nothing is lost.'],
            ['📱 Works everywhere', 'Embed on your website, or run it on WhatsApp and Instagram where your customers already are.'],
            ['📊 You see everything', 'Every conversation and lead is logged, so you know what customers ask and where sales leak.'],
          ].map(([title, text]) => (
            <article key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="how">
        <h2>Live in three steps</h2>
        <ol>
          <li><span>01</span><strong>Connect</strong><p>We plug StackChat into your website, WhatsApp or Instagram.</p></li>
          <li><span>02</span><strong>Train</strong><p>It learns your menu, services, prices, hours and policies.</p></li>
          <li><span>03</span><strong>Go live</strong><p>Customers get instant answers. You get leads and bookings.</p></li>
        </ol>
      </section>

      <section className="cta">
        <h2>Want this answering your customers?</h2>
        <p>Tell IFE STACK about your business and get a clear quote within 24 hours.</p>
        <div className="hero__actions">
          <a href={PORTFOLIO} className="btn">Start a Project</a>
          <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn btn--outline">
            WhatsApp me
          </a>
        </div>
      </section>

      <div className="mobile-cta">
        <a href={PORTFOLIO} className="btn">Start a Project</a>
        <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="btn btn--outline">WhatsApp</a>
      </div>
      <footer>
        StackChat AI — concept demo built by{' '}
        <a href="https://ifeoluwaportfolio-ten.vercel.app/" target="_blank" rel="noopener noreferrer">
          IFE STACK
        </a>
        , AI Builder &amp; Web Developer, Lagos (GMT+1).
      </footer>
    </main>
  )
}
