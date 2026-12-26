"use client";

import { useEffect, useRef, useState } from 'react';
import './system-pipeline-scrubber.css';
import { LuTerminal, LuCpu, LuNetwork, LuCheck, LuRadio, LuWorkflow, LuZap, LuServer } from 'react-icons/lu';

interface StageData {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  tech: string[];
  metrics: { label: string; value: string }[];
  log: string;
  codeSnippet: string;
}

const stages: StageData[] = [
  {
    id: 'ingest',
    step: 'STAGE 01',
    title: 'High-Throughput Ingestion',
    subtitle: 'Zero-latency WebSocket stream sniffing & creator radar',
    tech: ['Python 3.12', 'AsyncIO', 'Discord.py', 'TikTokLive WS'],
    metrics: [
      { label: 'Capture Latency', value: '< 8.2s' },
      { label: 'Monitored Feeds', value: '40+ Creators' },
      { label: 'Ingest Reliability', value: '99.98%' }
    ],
    log: '[STREAM_SNIFFER] Connected wss://webcast.tiktok.com/ws -> Live payload detected (Room: 73921048821). Routing to dispatcher...',
    codeSnippet: 'async def sniff_room_event(room_id: str):\n    async with ws_session.connect(f"{GATEWAY}/{room_id}") as stream:\n        packet = await stream.read_event()\n        await event_queue.put(packet)'
  },
  {
    id: 'reason',
    step: 'STAGE 02',
    title: 'Neural & Agentic Reasoning',
    subtitle: 'Bi-LSTM intent evaluation & Hermes autonomous flywheels',
    tech: ['Hermes Agent', 'TensorFlow', 'GloVe 100d', 'NLP Pipelines'],
    metrics: [
      { label: 'Model Accuracy', value: '89.11%' },
      { label: 'Inference Window', value: '34ms' },
      { label: 'Agent Loop Purity', value: 'Deterministic' }
    ],
    log: '[AI_AGENT_CORE] Intent: StreamStatusUpdate. Context evaluated. Sentiment score: 0.94. Action decision: DISPATCH_BROADCAST.',
    codeSnippet: 'agent_task = DispatcherPrompt(intent=intent, raw_payload=packet)\ndecision = await hermes_runtime.execute_flywheel(\n    task=agent_task,\n    context_guard=StrictSOP\n)'
  },
  {
    id: 'dispatch',
    step: 'STAGE 03',
    title: 'Deterministic Dispatch & Ledger',
    subtitle: 'Double-entry balance verification & multi-guild broadcast',
    tech: ['TypeScript', 'Prisma ORM', 'PSAK Standard', 'Discord REST'],
    metrics: [
      { label: 'Debit/Credit Drift', value: '0.00 IDR' },
      { label: 'Dispatch Fanout', value: 'Multi-Guild' },
      { label: 'Batch Commit', value: '< 15ms' }
    ],
    log: '[PSAK_LEDGER] Validating journal balance... Debit: Rp 1,500,000 | Credit: Rp 1,500,000 (Diff: 0). Journal ID #2026-081 committed.',
    codeSnippet: 'const balanceCheck = journal.lines.reduce((acc, l) => acc + (l.debit - l.credit), 0);\nif (balanceCheck !== 0) throw new UnbalancedJournalError();\nawait prisma.generalLedger.create({ data: journal });'
  },
  {
    id: 'heal',
    step: 'STAGE 04',
    title: 'Self-Healing & Edge Delivery',
    subtitle: 'Resilient ARM64 cloud operations with zero quota drain',
    tech: ['Linux ARM64', 'Docker', 'SQLite WAL', 'Oracle Cloud PaaS'],
    metrics: [
      { label: 'Infrastructure Cost', value: '$0/mo (PaaS)' },
      { label: 'Memory Footprint', value: '184 MB RSS' },
      { label: 'Auto-Recovery MTTR', value: '< 1.8s' }
    ],
    log: '[WATCHDOG_HEAL] Heartbeat ACK from all microservices. Memory envelope stable at 184MB. Zero API quota overrun detected.',
    codeSnippet: 'def health_probe(service_pool):\n    for s in service_pool:\n        if not s.is_healthy():\n            s.restart_isolated_container()\n            logger.warn(f"Auto-healed {s.name}")'
  }
];

export function SystemPipelineScrubber() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const current = stages[activeIdx];

  // Auto-cycle through the stages gently unless hovered/paused
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % stages.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <section
      ref={containerRef}
      className="sc-pipeline-section container"
      aria-label="Interactive Autonomous Pipeline Telemetry"
      onMouseEnter={() => setIsPlaying(false)}
      onMouseLeave={() => setIsPlaying(true)}
    >
      <div className="sc-pipeline-header">
        <div className="sc-pipeline-tag">
          <LuWorkflow size={15} />
          <span>SIGNATURE ARCHITECTURE · INTERACTIVE ENGINE SCRUBBER</span>
        </div>
        <h2 className="sc-pipeline-title">
          How my systems execute <span className="sc-accent-text">end-to-end</span>.
        </h2>
        <p className="sc-pipeline-description">
          From asynchronous WebSocket stream capture to neural reasoning and balanced financial ERP ledgers.
          Scrub the stages below to inspect real runtime metrics and execution code.
        </p>
      </div>

      {/* Scrub Navigation Bar */}
      <div className="sc-pipeline-scrub-bar" role="tablist" aria-label="Pipeline Stages">
        {stages.map((stage, idx) => {
          const isActive = idx === activeIdx;
          const isPassed = idx < activeIdx;
          return (
            <button
              key={stage.id}
              role="tab"
              aria-selected={isActive}
              className={`sc-scrub-step-btn ${isActive ? 'is-active' : ''} ${isPassed ? 'is-passed' : ''}`}
              onClick={() => {
                setActiveIdx(idx);
                setIsPlaying(false);
              }}
            >
              <div className="sc-step-num-wrap">
                <span className="sc-step-num">0{idx + 1}</span>
                {isActive && <span className="sc-active-indicator" />}
              </div>
              <div className="sc-step-info">
                <span className="sc-step-title">{stage.title}</span>
                <span className="sc-step-sub">{stage.tech[0]}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Stage Interactive Viewport */}
      <div className="sc-pipeline-card">
        <div className="sc-card-top-bar">
          <div className="sc-window-dots">
            <span className="dot-red" />
            <span className="dot-yellow" />
            <span className="dot-green" />
          </div>
          <div className="sc-window-title">
            <LuRadio size={13} className="sc-spin-slow" />
            <span>telemetry.rakaputra.dev // {current.id.toUpperCase()}_STAGE</span>
          </div>
          <div className="sc-window-badge">
            <LuZap size={13} />
            <span>LIVE PIPELINE</span>
          </div>
        </div>

        <div className="sc-card-grid">
          {/* Left Column: Context, Tech, Metrics */}
          <div className="sc-card-context">
            <div className="sc-badge-row">
              <span className="sc-stage-pill">{current.step}</span>
              <span className="sc-stage-sub-pill">{current.subtitle}</span>
            </div>

            <h3 className="sc-context-title">{current.title}</h3>

            <div className="sc-tech-tag-group">
              {current.tech.map((t) => (
                <span key={t} className="sc-tech-tag">
                  {t}
                </span>
              ))}
            </div>

            <div className="sc-metrics-grid">
              {current.metrics.map((m) => (
                <div key={m.label} className="sc-metric-box">
                  <div className="sc-metric-val">{m.value}</div>
                  <div className="sc-metric-label">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Code & Terminal Stream */}
          <div className="sc-card-terminal">
            <div className="sc-terminal-header">
              <LuTerminal size={14} />
              <span>LOG STREAM // REAL-TIME DISPATCH</span>
            </div>
            <pre className="sc-code-block">
              <code>{current.codeSnippet}</code>
            </pre>
            <div className="sc-terminal-log">
              <span className="sc-log-prefix">&gt;</span>
              <span className="sc-log-content">{current.log}</span>
            </div>
          </div>
        </div>

        {/* Bottom Interactive Progress Bar */}
        <div className="sc-timeline-rail">
          <div
            className="sc-timeline-fill"
            style={{ width: `${((activeIdx + 1) / stages.length) * 100}%` }}
          />
        </div>
      </div>
    </section>
  );
}
