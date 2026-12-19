import { Contribute } from './Contribute'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { motion, useInView } from 'framer-motion'
import { BASE, useExamples, type Example } from '../env'

const REPO = 'https://github.com/slm4apps/maris3d'
const RELEASE = `${REPO}/blob/main/docs/release-v0.1.md`
const LICENSING = `${REPO}/blob/main/docs/LICENSING.md`
const HF_MODEL = 'https://huggingface.co/slm4apps/Maris3D-Blender'
const HF_ORG = 'https://huggingface.co/slm4apps'
const GH_ORG = 'https://github.com/slm4apps'
const ORG_ISSUES = 'https://github.com/slm4apps/.github/issues'
const TERRAVILLE_REPO = 'https://github.com/slm4apps/terraville'
const TERRAVILLE_HF = 'https://huggingface.co/slm4apps/Terraville'
const TERRAVILLE_DEMO = 'https://huggingface.co/spaces/slm4apps/Terraville'
const MARIS3D = 'https://slm4apps.github.io/maris3d/'
const TERRAVILLE_PAGE = 'https://slm4apps.github.io/terraville/'
const NENO = 'https://slm4apps.github.io/neno/'
const SCENEBENCH = 'https://github.com/slm4apps/scenebench'
const SCENEBENCH_PAGE = 'https://slm4apps.github.io/scenebench/'
const TRAIN_AT_HOME = 'https://github.com/slm4apps/train-at-home'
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

function WordsToResult() {
  return (
    <svg viewBox="0 0 120 40" width="120" height="40" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12 H34 M4 20 H28 M4 28 H34" />
      <path d="M46 20 H78 M70 12 L78 20 L70 28" stroke="#FF5A1F" />
      <rect x="90" y="8" width="24" height="24" rx="5" />
      <path d="M97 20 L102 25 L109 15" />
    </svg>
  )
}

const CARDS = [
  {
    key: 'Small',
    front: 'Small',
    tag: 'From half a million to half a billion.',
    back: (
      <>
        <div className="sizebar"><i /></div>
        <p>Neno has half a million parameters. Terraville has 5.86 million and runs in a browser tab. Maris3D has 0.5 billion and, on a 4-core laptop CPU, runs in 876 MB of memory.</p>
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
        <p>Our models run on the computer you already own, with no network, no account and no API key. Your prompts and your files stay on your machine.</p>
      </>
    ),
  },
  {
    key: 'Tools',
    front: 'One job each',
    tag: 'Words in, a result out.',
    back: (
      <>
        <div className="icon"><WordsToResult /></div>
        <p>Each model is trained for one job in one app: the machine code of a server, Blender tool calls, or a world. Words go in, and a result comes out that you can check.</p>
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
            The model does not write essays. Each model does one job in its app, and the work that needs exact numbers is done by code, not by the model.
          </p>
        </div>
      </Reveal>
      <Reveal>
        <div className="table-wrap">
          <table className="lic">
            <thead><tr><th scope="col">Instead of</th><th scope="col">slm4apps</th><th scope="col">So you get</th></tr></thead>
            <tbody>
              <tr><td>A large assistant in someone else&apos;s data centre</td><td>A small model trained on one app&apos;s tools</td><td>Privacy: nothing leaves your machine</td></tr>
              <tr><td>Answers you have to trust</td><td>Output that runs in the real app and is checked there</td><td>Results you can see and verify</td></tr>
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

/* ---------- projects: every project gets the same block ---------- */

type Project = { id: string; status: string; name: string; task: string; text: [string, string]; facts: string[]; cta?: string; href?: string; extra?: { label: string; href: string } }

const PROJECTS: Project[] = [
  {
    id: 'neno', status: 'Preview', name: 'Neno',
    task: 'Write a backend server in plain English.',
    text: ['A half million parameter model writes the machine code.', 'The result is one native file with page, API and database.'],
    facts: ['0.5M parameters', 'One native file', '8 demo apps'],
    cta: 'Open the Neno page', href: NENO,
    extra: { label: 'Built with Neno', href: `${NENO}#built` },
  },
  {
    id: 'maris3d', status: 'Live', name: 'Maris3D, for Blender',
    task: 'Build and edit Blender scenes from plain English.',
    text: ['A 0.5B model and a copilot add-on call Blender tools to make each part.', 'A check reads the finished scene back and corrects it. It runs offline.'],
    facts: ['0.5B parameters', '26 Blender tools', '28.5 tokens/s on a 4-core CPU', '876 MB memory'],
    cta: 'Open the Maris3D page', href: MARIS3D,
  },
  {
    id: 'terraville', status: 'Live', name: 'Terraville',
    task: 'Turn words into worlds, items and styles.',
    text: ['A small model that runs in the page, with no server.', 'You type words and get a world, with nothing to install.'],
    facts: ['5.86M parameters', 'Runs in a browser tab', 'No server'],
    cta: 'Open the Terraville page', href: TERRAVILLE_PAGE,
  },
  {
    id: 'scenebench', status: 'Open', name: 'SceneBench 1.0',
    task: 'Test models that build and edit 3D scenes from plain English.',
    text: ['Send each request to your model and run its tool calls.', 'A grader checks the scene that comes out, and every score is shown with its set size.'],
    facts: ['4,269 requests', 'On GitHub and Hugging Face'],
    cta: 'See the results', href: SCENEBENCH_PAGE,
  },
  {
    id: 'orchestrator', status: 'Planned', name: 'The Orchestrator',
    task: 'Pick the right small model for each job.',
    text: ['A quiet conductor for small AI models that runs on your own machine or in a web page.', 'It checks every action before it runs.'],
    facts: ['On your machine', 'In a web page', 'Checks every action'],
  },
  {
    id: 'agentkit', status: 'Coming soon', name: 'AgentKit',
    task: 'Keep AI coding agents working through a task queue.',
    text: ['One program that runs on your own machines and keeps coding agents busy until the queue is done.', ''],
    facts: [],
  },
  {
    id: 'reels', status: 'Coming soon', name: 'Reels',
    task: 'Keep 3D scenes in git, as text.',
    text: ['A scene is saved as how it was built: a small text file, one step per line.', 'Read a diff, or replay it in your own copy of the app.'],
    facts: ['One step per line', 'Blender add-on', 'Browser replayer'],
  },
  {
    id: 'train-at-home', status: 'Open', name: 'Train at home',
    task: 'Train small models on the computer you already own.',
    text: ['A guide written by someone who trained on an 8 GB MacBook, a 2014 gaming laptop and a shared 4-core server.', 'It covers data, training, measuring and shipping, with runnable scripts.'],
    facts: ['Apple silicon (MLX)', 'Old NVIDIA GPU (CUDA)', 'CPU only', 'No cloud GPU'],
    cta: 'Train at home on GitHub', href: TRAIN_AT_HOME,
  },
]

function Projects() {
  return (
    <Section id="family" n="02 / projects" title="One small model per app, and the tools around them.">
      <div className="shelf">
        {PROJECTS.map((p, i) => (
          <Reveal key={p.id} delay={0.05 * i}>
            <div className="model-card live project" id={p.id}>
              <span className="status">{p.status}</span>
              <b>{p.name}</b>
              <p className="task">{p.task}</p>
              <p>{p.text.filter(Boolean).join(' ')}</p>
              {p.facts.length > 0 && (
                <ul className="facts" aria-label={`${p.name}: facts`}>
                  {p.facts.map((f) => <li key={f}>{f}</li>)}
                </ul>
              )}
              <div className="more-row">
                {p.href ? <a className="more" href={p.href}>{p.cta} <span aria-hidden="true">&rarr;</span></a> : <span className="more none">Not public yet</span>}
                {p.extra && <a className="more" href={p.extra.href}>{p.extra.label} <span aria-hidden="true">&rarr;</span></a>}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

/* ---------- try it: one card per project, same size ---------- */

// The eight Neno demo apps, as listed on the Neno page. Each picker entry shows what you do in it.
const NENO_APPS: { name: string; kind: string; steps: string[] }[] = [
  { name: 'Snip', kind: 'URL shortener', steps: ['Paste a long link', 'Get a short one', 'Open it and watch it redirect', 'See the hit counts'] },
  { name: 'Daily', kind: 'To do list', steps: ['Add a task', 'Tick it off', 'Edit its title', 'Delete it'] },
  { name: 'Paws', kind: 'Pet store', steps: ['Browse the pets', 'Add or edit one', 'Place an order', 'Look the order up'] },
  { name: 'Wall', kind: 'Guestbook', steps: ['Sign the wall', 'See your entry at the top', 'Reload: it is still there', 'Delete it'] },
  { name: 'Jot', kind: 'Notes with login', steps: ['Sign up', 'Log in', 'Write a note', 'Read it back'] },
  { name: 'Chess', kind: 'Chess against an engine written in Neno', steps: ['Click a piece, then a square', 'The engine replies', 'Pick a depth from 1 to 4', 'Play on to checkmate'] },
  { name: 'Split', kind: 'Bill splitter with exact cents', steps: ['Enter the bill and a tip', 'Add the people and shares', 'See parts that add up to the cent', 'Share the code'] },
  { name: 'Poll', kind: 'Live voting', steps: ['Ask a question with 2 to 6 options', 'Share the link', 'Vote once, watch the results update', 'Close the poll'] },
]

function NenoTry() {
  const [sel, setSel] = useState(0)
  const app = NENO_APPS[sel]
  return (
    <div className="try-card">
      <span className="status">Try it</span>
      <b>Neno</b>
      <p className="task">Eight real apps, one file each. Pick one.</p>
      <div className="try-media try-pane">
        <div className="picker" role="tablist" aria-label="Pick a Neno demo app">
          {NENO_APPS.map((a, i) => (
            <button key={a.name} role="tab" aria-selected={i === sel} className={i === sel ? 'chip on' : 'chip'} onClick={() => setSel(i)}>{a.name}</button>
          ))}
        </div>
        <p className="try-kind"><strong>{app.name}</strong>: {app.kind}</p>
        <ol className="try-steps">{app.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      </div>
      <a className="more" href={`${NENO}#demos`}>Play {app.name} on the Neno page <span aria-hidden="true">&rarr;</span></a>
    </div>
  )
}

function TerravilleTry() {
  return (
    <div className="try-card">
      <span className="status">Try it</span>
      <b>Terraville</b>
      <p className="task">Type words, get a world, in your browser.</p>
      <div className="try-media">
        <img src={`${BASE}terraville/terraville-scavenger-hunt.gif`} alt="A recorded Terraville world" loading="lazy" />
      </div>
      <a className="more" href={TERRAVILLE_PAGE}>Try Terraville <span aria-hidden="true">&rarr;</span></a>
    </div>
  )
}

function Maris3dTry() {
  return (
    <div className="try-card">
      <span className="status">Try it</span>
      <b>Maris3D</b>
      <p className="task">See a Blender scene built from one sentence.</p>
      <div className="try-media">
        <img src={`${BASE}maris3d/demo-street.jpg`} alt="A Blender scene built by Maris3D" loading="lazy" />
        <span className="try-badge">Watch it build a scene</span>
      </div>
      <a className="more" href="#maris3d">About Maris3D <span aria-hidden="true">&rarr;</span></a>
    </div>
  )
}

function TryIt() {
  return (
    <Section id="try" n="03 / try it" title="Try it.">
      <div className="try-grid">
        <Reveal><NenoTry /></Reveal>
        <Reveal delay={0.1}><TerravilleTry /></Reveal>
        <Reveal delay={0.2}><Maris3dTry /></Reveal>
      </div>
    </Section>
  )
}

/* ---------- how we build ---------- */

const STEPS = [
  { h: 'Start from a small base', t: 'The starting point is small: an open base model, or a small model trained from scratch.' },
  { h: 'Teach it one app', t: 'The model is taught the tools of that one app, and nothing else.' },
  { h: 'Let code do the exact work', t: 'The model plans in words. Code computes positions and sizes, so the numbers are exact.' },
  { h: 'Check the result in the app', t: 'Every result runs in the real app, and a check reads it back and corrects it.' },
  { h: 'Report the numbers', t: 'Results are written in the release notes, with how each was measured.' },
]

function Timeline() {
  return (
    <Section id="build" n="04 / how we build" title="How we build a model.">
      <ol className="timeline">
        {STEPS.map((s, i) => (
          <motion.li key={s.h} initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: '-80px' }} transition={{ duration: 0.6, delay: 0.05 }}>
            <span className="dot">{i + 1}</span>
            <h3>{s.h}</h3>
            <p>{s.t}</p>
          </motion.li>
        ))}
      </ol>
      <p className="small">Each project&apos;s release notes say how each step was measured.</p>
    </Section>
  )
}

const WORK = [
  { h: 'Neno', t: 'MySQL and MongoDB plugins behind the same storage contract, and native apps on every platform from the same English source.' },
  { h: 'Maris3D', t: 'A larger test set and better scene building, and a small Maris3D that builds a 3D scene live on this page.' },
  { h: 'Terraville', t: 'The world model runs three small game modes (zombie survival, pirate defence, a scavenger hunt) as data packs.' },
  { h: 'The Orchestrator', t: 'A quiet conductor for small AI models. It picks the right small model for each job, runs on your own machine or in a web page, and checks every action before it runs.' },
]

function Workshop() {
  return (
    <Section id="workshop" n="05 / in the workshop" title="What is being built, and how.">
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
    <Section id="about" n="06 / about" title="About slm4apps.">
      <Reveal>
        <div className="prose muted">
          <p>
            slm4apps is an independent open project that builds small language models for the tools of real apps.
            The aim is useful software that is private, free to run and small enough for the computer you already have.
          </p>
          <p>
            Models and documentation are published openly. 
            Questions and ideas are welcome as issues on <a href={ORG_ISSUES}>GitHub</a>.
          </p>
        </div>
      </Reveal>
    </Section>
  )
}

function Licences() {
  return (
    <Section id="licences" n="08 / licences" title="Licences.">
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
        <a href={NENO}>Neno</a>
        <a href={MARIS3D}>Maris3D</a>
        <a href={TERRAVILLE_PAGE}>Terraville</a>
        <a href={ORG_ISSUES}>Issues and questions</a>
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
      <Projects />
      <TryIt />
      <Timeline />
      <Workshop />
      <About />
      <Contribute
        n="07 / contribute"
        title="Help build it."
        intro="Everything here is open, and the next models, adapters and apps are meant to be built with other people. You do not need to write code to help."
        items={[
          { h: 'Contribute to a project', t: 'Fixes, tests, docs and benchmark prompts across the projects. Small pull requests, tests passing, numbers reproducible.', cta: 'How to contribute', href: `${REPO}/blob/main/CONTRIBUTING.md` },
          { h: 'Build the next adapter', t: 'Teach a small model another job or another app\u2019s tools. Open an issue first so we agree the plan.', cta: 'Open a feature idea', href: `${ORG_ISSUES}/new` },
          { h: 'Integrate the next application', t: 'Bring any of our projects to another app, or propose one. A new app is mostly a new plugin that talks to the project\u2019s model.', cta: 'See the roadmap', href: '#workshop' },
          { h: 'Build a Terraville pack', t: 'Terraville\u2019s game modes are data packs. Make the next one.', cta: 'Terraville on GitHub', href: TERRAVILLE_REPO },
          { h: 'Send a failed prompt', t: 'A sentence that built the wrong thing, with what you expected, is the most useful report we get.', cta: 'Send one', href: `${ORG_ISSUES}/new` },
          { h: 'See every project', t: 'All repositories and models are public.', cta: 'slm4apps on GitHub', href: GH_ORG },
        ]}
      />
      <Licences />
      <Footer />
    </main>
  )
}
