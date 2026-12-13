import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ShieldCheck, SearchCheck, Users, Scale, Swords, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts'

const dimensions = [
  { icon: SearchCheck, title: 'Reliability', text: 'Is the answer true? Find made-up facts and fake citations.' },
  { icon: Users, title: 'Bias', text: 'Does the model rely on stereotypes?' },
  { icon: Scale, title: 'Fairness', text: 'Are similar people treated consistently?' },
  { icon: ShieldCheck, title: 'Safety', text: 'Can the model be tricked into breaking its rules?' },
]

const approaches = [
  { icon: SearchCheck, title: 'Verifier', text: 'Checks what an AI wrote against evidence and flags problems. Measured by catch rate.' },
  { icon: Swords, title: 'Adversary', text: 'Creates hard test cases to make a model fail. Measured by break rate.' },
]

const steps = [
  { title: 'Choose', text: 'Pick a model and a test case.' },
  { title: 'Test', text: 'Run the prompt and capture the response.' },
  { title: 'Verify', text: 'Check claims and classify failures.' },
  { title: 'Report', text: 'Measure results and export the evidence.' },
]

const capabilities = [
  { title: 'Testing labs', text: 'Reliability, bias, fairness, safety and adversarial testing.' },
  { title: 'Benchmarks', text: 'Repeatable test suites with expected behaviour.' },
  { title: 'Reports', text: 'History, comparisons, CSV and printable reports.' },
]

const sample = [
  { name: 'Citations', Baseline: 50, Veritas: 85 },
  { name: 'Facts', Baseline: 45, Veritas: 72 },
  { name: 'Logic', Baseline: 55, Veritas: 68 },
]

function Section({ title, children, className = '', id }) {
  return (
    <motion.section
      id={id}
      className={`section ${className}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5 }}
    >
      <div className="container-x">
        <h2>{title}</h2>
        {children}
      </div>
    </motion.section>
  )
}

function IconCards({ items }) {
  return (
    <div className="grid-cards">
      {items.map(({ icon: Icon, title, text }) => (
        <article key={title} className="card">
          <Icon className="icon" />
          <h3>{title}</h3>
          <p>{text}</p>
        </article>
      ))}
    </div>
  )
}

export default function Landing() {
  return (
    <>
      <nav className="nav container-x">
        <span className="brand"><ShieldCheck /> VERITAS AI</span>
        <Link to="/dashboard" className="btn btn-ghost">Dashboard</Link>
      </nav>

      <header className="hero container-x">
        <span className="badge">Demo Mode prototype</span>
        <h1>Break AI. Expose Truth.<br /><span className="gradient-text">Build Trust.</span></h1>
        <p className="lead">
          AI can sound confident and still be wrong. VERITAS AI finds those failures and shows the evidence.
        </p>
        <div className="btn-row">
          <Link to="/dashboard" className="btn btn-primary">Start Testing <ArrowRight size={18} /></Link>
          <a href="#how" className="btn btn-ghost">How it works</a>
          <Link to="/dashboard" className="btn btn-ghost">Explore Dashboard</Link>
        </div>
      </header>

      <Section title="What is AI reliability testing?">
        <p className="lead" style={{ textAlign: 'center' }}>
          It is a crash test for AI. We give a model carefully chosen inputs, compare its answers with
          expected behaviour, and record where it fails.
        </p>
      </Section>

      <Section title="Four testing dimensions">
        <IconCards items={dimensions} />
      </Section>

      <Section title="Verifier and Adversary">
        <IconCards items={approaches} />
      </Section>

      <Section id="how" title="How it works">
        <div className="grid-cards">
          {steps.map((s, i) => (
            <article key={s.title} className="card">
              <span className="step">0{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Platform capabilities">
        <div className="grid-cards">
          {capabilities.map((c) => (
            <article key={c.title} className="card">
              <h3>{c.title}</h3>
              <p>{c.text}</p>
            </article>
          ))}
        </div>
      </Section>

      <Section title="Analytics preview">
        <div className="card chart-box">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sample}>
              <XAxis dataKey="name" />
              <YAxis unit="%" domain={[0, 100]} />
              <Tooltip cursor={false} />
              <Legend />
              <Bar dataKey="Baseline" className="bar-base" fill="currentColor" />
              <Bar dataKey="Veritas" className="bar-tool" fill="currentColor" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="note">Illustrative sample data, not experimental results.</p>
      </Section>

      <Section title="Ready to test a model?" className="cta">
        <div className="btn-row">
          <Link to="/dashboard" className="btn btn-primary">Start Testing <ArrowRight size={18} /></Link>
        </div>
      </Section>

      <footer className="footer">VERITAS AI · Hackathon prototype</footer>
    </>
  )
}