import { Contribute } from './Contribute'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { BASE, useExamples, type Example } from '../env'

const REPO = 'https://github.com/slm4apps/maris3d'
const RELEASE = `${REPO}/blob/main/docs/release-v0.1.md`
const LICENSING = `${REPO}/blob/main/docs/LICENSING.md`
const HF_MODEL = 'https://huggingface.co/slm4apps/Maris3D-Blender'
const HF_ORG = 'https://huggingface.co/slm4apps'
const GH_ORG = 'https://github.com/slm4apps'
const TERRAVILLE_REPO = 'https://github.com/slm4apps/terraville'
const TERRAVILLE_HF = 'https://huggingface.co/slm4apps/Terraville'
const TERRAVILLE_DEMO = 'https://huggingface.co/spaces/slm4apps/Terraville'
const MARIS3D = 'https://slm4apps.github.io/maris3d/'
const TERRAVILLE_PAGE = 'https://slm4apps.github.io/terraville/'
const NENO = 'https://slm4apps.github.io/neno/'
const SCENEBENCH = 'https://github.com/slm4apps/scenebench'
const SCENEBENCH_PAGE = 'https://slm4apps.github.io/scenebench/'
const REELS = 'https://github.com/slm4apps/reels'
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.7, delay, ease: 'easeOut' }}>
      {children}
    </motion.div>
  )
}

function Section({ id, n, title, children }: { id?: string; n: string; title: string; children: ReactNode }) {
  return (
    <section className="sec" id={id}>
      <Reveal>
        <p className="eyebrow">{n}</p>
        <h2>{title}</h2>
      </Reveal>
      {children}
    </section>
  )
}

/* ---------- three flip cards ---------- */

function WifiOff() {
  return (
    <svg viewBox="0 0 64 48" width="72" height="54" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
      <path d="M6 18 Q32 -2 58 18" /><path d="M16 28 Q32 15 48 28" /><circle cx="32" cy="38" r="2.5" fill="currentColor" />
      <path d="M8 44 L56 4" stroke="#FF5A1F" />
    </svg>
  )
}

function MiniCall() {
  const text = '{"tool":"add_primitive"}'
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref)
  const [n, setN] = useState(text.length)
  useEffect(() => {
    if (!inView || reduced()) return
    setN(0)
    const id = setInterval(() => setN((v) => (v >= text.length + 12 ? 0 : v + 1)), 90)
    return () => clearInterval(id)
  }, [inView])
  return <span ref={ref} className="minicall">{text.slice(0, n)}<i className="caret" /></span>
}

const CARDS = [
  {
    key: 'Small',
    front: 'Small',
    tag: 'From 5.86 million to half a billion.',
    back: (
      <>
        <div className="sizebar"><i /></div>
        <p>Terraville has 5.86 million parameters and runs in a browser tab. Maris3D has 0.5 billion: its base file is 531 MB plus a 12 MB adapter, and on a 4-core laptop CPU it runs in 876 MB of memory (version 0.2.1).</p>
      </>
    ),
  },
  {
    key: 'Local',
    front: 'Local',
    tag: 'Offline. No account.',
    back: (
      <>
        <div className="icon"><WifiOff /></div>
        <p>Our models run on the computer you already own, with no network, no account and no API key. Maris3D version 0.2.1 generates about 28.5 tokens per second on a 4-core Intel laptop CPU (i7-6700HQ, three runs, no GPU). Your prompts and your files stay on your machine.</p>
      </>
    ),
  },
  {
    key: 'Tools',
    front: 'Tools, not text',
    tag: 'It answers with calls.',
    back: (
      <>
        <div className="icon"><MiniCall /></div>
        <p>Each model is trained on one app&apos;s fixed set of tools (Maris3D: 26 Blender tools). It returns a tool call; the host runs it in the app and tells the model what happened.</p>
      </>
    ),
  },
]

function Flip({ c }: { c: (typeof CARDS)[number] }) {
  const [on, setOn] = useState(false)
  return (
    <button className={on ? 'flip on' : 'flip'} aria-pressed={on} onClick={() => setOn((v) => !v)} aria-label={`${c.front}: ${c.tag} Press to turn the card.`}>
      <span className="face front">
        <b>{c.front}</b>
        <span>{c.tag}</span>
        <em>tap to turn</em>
      </span>
      <span className="face back">{c.back}</span>
    </button>
  )
}

function WhatWeDo() {
  return (
    <Section id="what" n="01 / small local models" title="Small, local, and built for tools.">
      <Reveal>
        <div className="prose muted">
          <p>
            Most assistants are large models in someone else&apos;s data centre. We go the other way. Pick one app, teach a small
            model that app&apos;s tools, and let it run on the machine you already own.
          </p>
          <p>
            The model does not write essays. It answers with a tool call, the host program runs the call inside the app, a check
            reads the result back, and the model is told what happened. The work that needs exact numbers is done by code, not by the model.
          </p>
        </div>
      </Reveal>
      <Reveal>
        <div className="table-wrap">
          <table className="lic">
            <thead><tr><th scope="col">Instead of</th><th scope="col">slm4apps</th><th scope="col">So you get</th></tr></thead>
            <tbody>
              <tr><td>A large assistant in someone else&apos;s data centre</td><td>A small model trained on one app&apos;s tools</td><td>Privacy: nothing leaves your machine</td></tr>
              <tr><td>Answers you have to trust</td><td>Tool calls that run in the real app and are read back and checked</td><td>Results you can see and verify</td></tr>
              <tr><td>A subscription and an API key</td><td>Open weights and open code, Apache-2.0</td><td>Free to run, yours to keep</td></tr>
            </tbody>
          </table>
        </div>
        <p className="small">For people who already work in an app, such as Blender or a game, and want help that runs on their own computer.</p>
      </Reveal>
      <div className="flips">
        {CARDS.map((c, i) => (
          <Reveal key={c.key} delay={i * 0.12}>
            <Flip c={c} />
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- sentence to tool call ---------- */

function Glyph({ kind, flash }: { kind: string; flash: number }) {
  const common = { fill: 'rgba(255,90,31,.15)', stroke: '#FF5A1F', strokeWidth: 2.5 }
  const shape =
    kind === 'cylinder' ? (
      <><ellipse cx="60" cy="30" rx="30" ry="10" {...common} /><path d="M30 30 V70 A30 10 0 0 0 90 70 V30" {...common} /></>
    ) : kind === 'torus' ? (
      <><ellipse cx="60" cy="50" rx="36" ry="22" {...common} /><ellipse cx="60" cy="50" rx="14" ry="7" {...common} /></>
    ) : kind === 'cube' ? (
      <><path d="M30 38 L60 22 L90 38 L60 54 Z" {...common} /><path d="M30 38 V72 L60 88 V54 M90 38 V72 L60 88" {...common} /></>
    ) : kind === 'sphere' ? (
      <><circle cx="60" cy="50" r="32" {...common} /><ellipse cx="60" cy="50" rx="32" ry="10" {...common} /></>
    ) : (
      <path d="M60 14 L92 82 H28 Z" {...common} />
    )
  return (
    <motion.svg key={flash} viewBox="0 0 120 100" className="glyph" aria-hidden="true" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14 }}>
      {shape}
    </motion.svg>
  )
}

function SentenceToCall() {
  const examples = useExamples()
  const [sel, setSel] = useState(0)
  const [typed, setTyped] = useState(Infinity)
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-120px' })
  const ex: Example | undefined = examples?.[sel]
  const json = ex ? JSON.stringify({ tool: ex.call.tool, part: ex.call.part, t_ms: ex.call.t_ms, corrected_by_check: ex.call.corrected }) : ''
  const total = ex ? ex.sentence.length + 8 + json.length : 0

  useEffect(() => {
    if (!ex || !inView || reduced()) return
    setTyped(0)
    const id = setInterval(() => setTyped((v) => (v >= total + 6 ? (clearInterval(id), v) : v + 2)), 22)
    return () => clearInterval(id)
  }, [ex, inView, sel, total])

  const s = ex ? ex.sentence.slice(0, typed) : ''
  const done = ex ? typed >= ex.sentence.length : false
  const j = ex ? json.slice(0, Math.max(0, typed - ex.sentence.length - 8)) : ''
  const finished = ex ? typed >= total : false

  return (
    <Section id="calls" n="02 / how it works" title="A sentence goes in. A tool call comes out.">
      <Reveal>
        <p className="muted">
          These are real sentences from our recorded Christmas street build, each with the tool call the model made for it.
          The call fields are copied from the recording, not written for this page.
        </p>
      </Reveal>
      <div ref={ref} className="calls">
        <div className="picker" role="tablist" aria-label="Pick a recorded example">
          {(examples ?? []).map((e, i) => (
            <button key={e.kind} role="tab" aria-selected={i === sel} className={i === sel ? 'chip on' : 'chip'} onClick={() => setSel(i)}>
              {e.kind}
            </button>
          ))}
        </div>
        {ex && (
          <div className="demo">
            <div className="pane">
              <h3>You type</h3>
              <p className="said">{s}{!done && <i className="caret" />}</p>
            </div>
            <div className="pane">
              <h3>The model returns</h3>
              <pre className="json">{done ? j : ''}{done && !finished && <i className="caret" />}</pre>
              <p className="small">Recorded fields only: the tool and the part name.</p>
            </div>
            <div className="pane view">
              <h3>The app reacts</h3>
              {finished ? <Glyph kind={ex.kind} flash={sel} /> : <div className="glyph" />}
              <p className="small">{finished ? `${ex.call.tool}: ${ex.call.part} added (drawing is a sketch of the shape).` : ' '}</p>
            </div>
          </div>
        )}
        {/* no-JS-animation readers get the whole thing as text */}
        {ex && <p className="sr">{ex.sentence} Tool call: {json}</p>}
      </div>
    </Section>
  )
}

/* ---------- family ---------- */

function TiltCard() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rx = useSpring(useTransform(y, [-0.5, 0.5], [3, -3]), { stiffness: 120, damping: 24 })
  const ry = useSpring(useTransform(x, [-0.5, 0.5], [-3, 3]), { stiffness: 120, damping: 24 })
  return (
    <motion.a
      className="model-card live"
      href={MARIS3D}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 800 }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect()
        x.set((e.clientX - r.left) / r.width - 0.5)
        y.set((e.clientY - r.top) / r.height - 0.5)
      }}
      onMouseLeave={() => { x.set(0); y.set(0) }}
    >
      <img src={`${BASE}brand/maris3d-icon.svg`} width={64} height={64} alt="" />
      <span className="status">Live</span>
      <b>Maris3D, SLM for Blender</b>
      <span>A 0.5B model and a copilot add-on that build and edit Blender scenes by calling Blender tools. Offline.</span>
      <em>Open the Maris3D site</em>
    </motion.a>
  )
}

function Family() {
  return (
    <Section id="family" n="02 / products" title="One small model per app, and the tools around them.">
      <div className="shelf">
        <Reveal>
          <a className="model-card live" href={MARIS3D}>
            <img src={`${BASE}brand/maris3d-icon.svg`} width={64} height={64} alt="" />
            <span className="status">Live</span>
            <b>Maris3D, for Blender</b>
            <span>A 0.5B model and a copilot add-on that build and edit Blender scenes by calling Blender tools. Offline.</span>
            <em>Open the Maris3D page</em>
          </a>
        </Reveal>
        <Reveal delay={0.1}>
          <a className="model-card live" href={TERRAVILLE_PAGE}>
            <img src={`${BASE}brand/terraville-icon.svg`} width={64} height={64} alt="" />
            <span className="status">Live</span>
            <b>Terraville, an open-world model</b>
            <span>A 5.86 million parameter model that turns words into worlds, items and styles. It runs in the page, with no server. Words in. Worlds out.</span>
            <em>Open the Terraville page</em>
          </a>
        </Reveal>
        <Reveal delay={0.15}>
          <a className="model-card live" href={NENO}>
            <img src={`${BASE}brand/neno-icon.svg`} width={64} height={64} alt="" />
            <span className="status">Preview</span>
            <b>Neno: English in, native binary out</b>
            <span>Backend servers written in plain English. A half million parameter model writes the machine code: one native file with page, API and database.</span>
            <em>Open the Neno page</em>
          </a>
        </Reveal>
        <Reveal delay={0.2}>
          <div className="model-card empty">
            <span className="status">Planned</span>
            <b>The Orchestrator</b>
            <span>A quiet conductor for small AI models. It picks the right small model for each job, runs on your own machine or in a web page, and checks every action before it runs.</span>
            <em>Planned</em>
          </div>
        </Reveal>
        <Reveal delay={0.25}>
          <a className="model-card live" href={SCENEBENCH_PAGE}>
            <span className="status">Open</span>
            <b>SceneBench 1.0</b>
            <span>A test set for models that build and edit 3D scenes from plain English. Send each of 4,269 requests to your model, run its tool calls, and the grader checks the scene that comes out. Every score is measured and shown with its set size. Items on GitHub and Hugging Face.</span>
            <em>See the results</em>
          </a>
        </Reveal>
        <Reveal delay={0.3}>
          <div className="model-card empty">
            <span className="status">Planned</span>
            <b>Reels</b>
            <span>Version control for 3D scenes and models. A scene is saved as how it was built: a small text file, one step per line, with the action sent to the app and the app's answer. Keep it in git, read a diff, replay it in your own copy of the app. Early code exists (a Blender add-on and a browser replayer); no command line or package yet.</span>
            <em>Planned</em>
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

/* ---------- how we build ---------- */

const STEPS = [
  { h: 'Start from a small base', t: 'An open model is the starting point. Maris3D starts from Qwen2.5-Coder-0.5B-Instruct, from the Qwen team.' },
  { h: 'Teach it one app', t: 'A small add-on file teaches the base model the tools of that app, and nothing else.' },
  { h: 'Let code do the exact work', t: 'The model plans in words. Code computes positions and sizes and makes each part, so the numbers are exact.' },
  { h: 'Check the result in the app', t: 'Every call runs in the real app, and a check reads the finished scene back and corrects it.' },
  { h: 'Report it plainly', t: 'Results, limits and failures are written in the release notes, with how each was measured.' },
]

function Timeline() {
  return (
    <Section id="build" n="03 / how we build" title="How we build a model, with Maris3D as the example.">
      <ol className="timeline">
        {STEPS.map((s, i) => (
          <motion.li key={s.h} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.05 }}>
            <span className="dot">{i + 1}</span>
            <h3>{s.h}</h3>
            <p>{s.t}</p>
          </motion.li>
        ))}
      </ol>
      <p className="small">Details, limits and how each step was measured are in the <a href={RELEASE}>v0.1 release notes</a>.</p>
    </Section>
  )
}

const WORK = [
  { h: 'Maris3D, next version', t: 'A larger test set and better scene building.' },
  { h: 'Terraville, game use cases', t: 'The world model runs three small game modes (zombie survival, pirate defence, a scavenger hunt) as data packs.' },
]

function Workshop() {
  return (
    <Section id="workshop" n="04 / in the workshop" title="What is being built, and how.">
      <div className="shelf">
        {WORK.map((w, i) => (
          <Reveal key={w.h} delay={0.08 * i}>
            <div className="model-card empty"><b>{w.h}</b><span>{w.t}</span></div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

function About() {
  return (
    <Section id="about" n="05 / about" title="About slm4apps.">
      <Reveal>
        <div className="prose muted">
          <p>
            slm4apps is an independent open project that builds small language models for the tools of real apps.
            The aim is useful software that is private, free to run and small enough for the computer you already have.
          </p>
          <p>
            Models and documentation are published openly. 
            Questions and ideas are welcome as issues on <a href={REPO}>GitHub</a>.
          </p>
        </div>
      </Reveal>
    </Section>
  )
}

function Licences() {
  return (
    <Section id="licences" n="07 / licences" title="Licences.">
      <Reveal>
        <div className="table-wrap">
          <table className="lic">
            <thead><tr><th scope="col">What</th><th scope="col">Licence</th></tr></thead>
            <tbody>
              <tr><td>Code, documentation and model weights</td><td>Apache-2.0</td></tr>
              <tr><td>Files that run inside Blender (the add-on)</td><td>GPL-3.0-or-later, like Blender</td></tr>
              <tr><td>Maris3D base model Qwen2.5-Coder-0.5B-Instruct (Alibaba Cloud / Qwen team)</td><td>Apache-2.0</td></tr>
            </tbody>
          </table>
        </div>
        <p className="small">Full terms in <a href={LICENSING}>docs/LICENSING.md</a>.</p>
      </Reveal>
    </Section>
  )
}

function Footer() {
  return (
    <footer className="foot">
      <p className="foot-links">
        <a href="https://github.com/slm4apps">GitHub</a>
        <a href="https://huggingface.co/slm4apps">Hugging Face</a>
        <a href={MARIS3D}>Maris3D</a>
        <a href={TERRAVILLE_PAGE}>Terraville</a>
        <a href={NENO}>Neno</a>
        <a href={`${REPO}/issues`}>Issues and questions</a>
      </p>
      <p>Models, code and docs are Apache-2.0. The Blender add-on is GPL-3.0-or-later. See <a href="#licences">Licences</a>.</p>
      <p className="small">Blender is a trademark of the Blender Foundation. slm4apps is not affiliated with or endorsed by it.</p>
      <p className="small">This page uses no trackers, no cookies and no outside servers.</p>
    </footer>
  )
}

export function Sections() {
  return (
    <main id="story">
      <WhatWeDo />
      <Family />
      <Timeline />
      <Workshop />
      <About />
      <Contribute
        n="06 / contribute"
        title="Help build it."
        intro="Everything here is open, and the next models, adapters and apps are meant to be built with other people. You do not need to write code to help."
        items={[
          { h: 'Contribute to a project', t: 'Fixes, tests, docs and benchmark prompts across the projects. Small pull requests, tests passing, numbers reproducible.', cta: 'How to contribute', href: `${REPO}/blob/main/CONTRIBUTING.md` },
          { h: 'Build the next adapter', t: 'Teach a small model another job or another app\u2019s tools. Open an issue first so we agree the plan.', cta: 'Open a feature idea', href: `${REPO}/issues/new?template=feature_idea.md` },
          { h: 'Integrate the next application', t: 'Bring Maris3D to another app, or propose one. A new app is mostly a new plugin that talks to the same models.', cta: 'See the roadmap', href: `${REPO}/blob/main/ROADMAP.md` },
          { h: 'Build a Terraville pack', t: 'Terraville\u2019s game modes are data packs. Make the next one.', cta: 'Terraville on GitHub', href: TERRAVILLE_REPO },
          { h: 'Send a failed prompt', t: 'A sentence that built the wrong thing, with what you expected, is the most useful report we get.', cta: 'Send one', href: `${REPO}/issues/new?template=failed_prompt.md` },
          { h: 'See every project', t: 'All repositories and models are public.', cta: 'slm4apps on GitHub', href: GH_ORG },
        ]}
      />
      <Licences />
      <Footer />
    </main>
  )
}
