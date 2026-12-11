/* Rostrum interactive demo for getrostrum.dev.
   A live HTML copy of the app window with sample data and simulated levels.
   No dependencies, no network, no storage, no microphone or speaker access. */
(() => {
  'use strict';

  const mount = document.querySelector('[data-rostrum-demo]');
  if (!mount) return;
  const fallback = document.querySelector('[data-demo-fallback]');
  const flow = document.querySelector('.signal-flow');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motion.matches;

  // ---------- icons ----------

  const svg = body =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const I = {
    mixer: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
    apps: svg('<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M9 21h6"/>'),
    scenes: svg('<path d="M4 6h2M4 12h2M4 18h2M10 6h10M10 12h10M10 18h6"/>'),
    devices: svg('<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M9.5 9l-2 2 2 2M14.5 9l2 2-2 2M9 20h6"/>'),
    mic: svg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>'),
    settings: svg('<path d="M4 8h16M4 16h16"/><circle cx="9" cy="8" r="2.2" fill="currentColor"/><circle cx="15" cy="16" r="2.2" fill="currentColor"/>'),
    hp: svg('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6" rx="1.5"/><rect x="16.5" y="14" width="4" height="6" rx="1.5"/>'),
    speaker: svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
    speakerOff: svg('<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>'),
    link: svg('<path d="M9 8H7a4 4 0 0 0 0 8h2M15 8h2a4 4 0 0 1 0 8h-2M8.5 12h7"/>'),
    unlink: svg('<path d="M9 8H7a4 4 0 0 0 0 8h2M15 8h2a4 4 0 0 1 0 8h-2"/>'),
    menu: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    chev: svg('<path d="M7 10l5 5 5-5"/>'),
    more: svg('<circle cx="12" cy="6" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="12" cy="18" r="1.2" fill="currentColor"/>'),
    search: svg('<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>'),
    reset: svg('<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>'),
    check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    warn: svg('<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17.2v.1"/>'),
    collapse: svg('<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M9 4v16M15 10l-2 2 2 2"/>'),
    funnel: svg('<path d="M3 4h18l-7 8.5V20l-4-2v-5.5z"/>'),
    refresh: svg('<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4h-4"/>'),
    tune: svg('<path d="M4 7h7M15 7h5M4 17h3M11 17h9"/><circle cx="13" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  };
  const REC = '<span class="recdot" aria-hidden="true"></span>';

  // ---------- sample data (names and wording follow the app) ----------

  const BUSES = [
    { id: 'mic', name: 'Mic', input: true },
    { id: 'game', name: 'Game', auto: 'Auto: games' },
    { id: 'voice', name: 'Voice', auto: 'Auto: voice chat' },
    { id: 'music', name: 'Music', auto: 'Auto: music' },
    { id: 'alerts', name: 'Alerts', auto: 'Auto: stream alerts' },
    { id: 'desktop', name: 'Desktop', auto: 'Auto: everything else' },
  ];
  const PLAY = BUSES.filter(b => !b.input);
  const busName = id => BUSES.find(b => b.id === id).name;

  const APPS = [
    { id: 'lumen', name: 'Lumen Drift', kind: 'Recognised as a game', bus: 'game', letter: 'L' },
    { id: 'discord', name: 'Discord', kind: 'Recognised as a voice chat app', bus: 'voice', letter: 'D' },
    { id: 'spotify', name: 'Spotify', kind: 'Recognised as a music player', bus: 'music', letter: 'S' },
    { id: 'streamerbot', name: 'Streamer.bot', kind: 'Recognised as a stream alerts app', bus: 'alerts', letter: 'S' },
    { id: 'firefox', name: 'Firefox', kind: 'Recognised as a desktop app', bus: 'desktop', letter: 'F' },
  ];

  const PAGES = [
    { id: 'mixer', label: 'Mixer', icon: I.mixer },
    { id: 'apps', label: 'Apps', icon: I.apps },
    { id: 'scenes', label: 'Scenes', icon: I.scenes },
    { id: 'devices', label: 'Devices', icon: I.devices },
    { id: 'voice', label: 'Studio Voice', icon: I.mic },
    { id: 'obs', label: 'OBS', icon: '<span class="obs-dot" aria-hidden="true"></span>' },
    { id: 'settings', label: 'Settings', icon: I.settings },
  ];

  const HP_DEVICES = ['USB Headset Analog Stereo', 'Built-in Audio Analog Stereo', 'HDMI Monitor Speakers'];
  const MIC_DEVICES = ['USB Headset Mic', 'Built-in Audio Microphone', 'Webcam Microphone'];
  const SOUNDS = {
    natural: ['Natural', 'Lighter cleanup. Reduces rumble and noise, keeps your voice close to the mic.'],
    studio: ['Studio', 'Clean, clear and even — studio voice for most mics and desks.'],
    noisy: ['Noisy desk', 'Stronger cleanup for fans, keyboards, AC and busy rooms.'],
  };
  const OBS_SCENES = ['Game', 'Desktop', 'BRB', 'Overlays'];
  const TRACKS = [3, 4, 5, 6];
  const FADES = [[0, 'Off (switch at once)'], [150, '150 ms'], [300, '300 ms'], [600, '600 ms'], [1000, '1 second']];

  // Fader position (0..100) against the app's dB marks. 0 dB is the top of a bus fader.
  const PLAY_TICKS = [[100, 0], [77.3, -6], [61.3, -12], [39, -24], [15.3, -48], [0, -72]];
  const GAIN_TICKS = [[100, 12], [84, 6], [67, 0], [53, -6], [42, -12], [26, -24], [10, -48], [0, -72]];

  function posToDb(pos, ticks) {
    if (pos <= 0) return -Infinity;
    for (let i = 0; i < ticks.length - 1; i++) {
      const [p0, d0] = ticks[i];
      const [p1, d1] = ticks[i + 1];
      if (pos >= p1) return d1 + ((d0 - d1) * (pos - p1)) / (p0 - p1);
    }
    return -72;
  }

  function dbToPos(db) {
    if (!(db > -72)) return 0;
    for (let i = 0; i < PLAY_TICKS.length - 1; i++) {
      const [p0, d0] = PLAY_TICKS[i];
      const [p1, d1] = PLAY_TICKS[i + 1];
      if (db >= d1) return Math.min(100, p1 + ((p0 - p1) * (db - d1)) / (d0 - d1));
    }
    return 0;
  }

  const powerSum = dbs => {
    let p = 0;
    for (const d of dbs) if (d > -120) p += Math.pow(10, d / 10);
    return p > 0 ? 10 * Math.log10(p) : -Infinity;
  };

  // ---------- state ----------

  const clone = o => JSON.parse(JSON.stringify(o));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  function busDefault(id) {
    const quiet = id === 'music' || id === 'mic';
    return {
      hp: 100,
      st: 100,
      gain: 67,
      linked: true,
      bal: 0,
      muted: false,
      solo: false,
      dest: quiet ? 'stream' : 'both',
      vod: !quiet,
      chat: false,
      chatVol: 70,
      chatMuted: false,
    };
  }

  function makeMix(over = {}) {
    const buses = {};
    for (const b of BUSES) buses[b.id] = Object.assign(busDefault(b.id), over[b.id] || {});
    return { buses, masters: { hp: { level: 82, muted: false }, st: { level: 88, muted: false } } };
  }

  function initialState() {
    // Alerts has Voice chat on in Live so the demo shows the Chat Mic path from the start.
    const scenes = {
      Live: makeMix({ alerts: { chat: true } }),
      'Just Chatting': makeMix({ game: { hp: 58, st: 52 }, music: { st: 84 }, desktop: { hp: 90, st: 84 }, alerts: { chat: true } }),
      BRB: makeMix({ mic: { muted: true }, game: { muted: true }, voice: { st: 0, linked: false }, music: { st: 100 } }),
    };
    return {
      page: 'mixer',
      collapsed: false,
      scenes,
      order: ['Live', 'Just Chatting', 'BRB'],
      active: 'Live',
      def: 'Live',
      picked: 'Live',
      dirty: false,
      mix: clone(scenes.Live),
      apps: APPS.map(a => ({ ...a, home: a.bus, how: 'auto', always: false, vol: 100 })),
      autoAssign: true,
      search: '',
      dev: { hp: 0, mic: 0, mono: false, fallback: false },
      voice: { on: true, sound: 'studio', sidetone: false, scope: 'all' },
      check: { phase: 'idle', peak: -Infinity, result: '' },
      obs: {
        ready: false,
        checking: false,
        tracks: { 3: 'keep', 4: 'keep', 5: 'keep', 6: 'keep' },
        applied: { 3: 'keep', 4: 'keep', 5: 'keep', 6: 'keep' },
        map: { Game: 'none', Desktop: 'none', BRB: 'none', Overlays: 'none' },
      },
      set: {
        tab: 'general', login: true, tray: false, hideClose: true, autoSave: true, confirm: false,
        fade: 600, scroll: false, osd: true, ducking: false, follow: false, updates: true, autoInstall: true, crash: 'ask',
      },
    };
  }

  let S = initialState();

  const sceneOf = mix => {
    const s = clone(mix);
    for (const id in s.buses) s.buses[id].solo = false;
    return s;
  };
  const soloOn = () => PLAY.some(b => S.mix.buses[b.id].solo);
  const silent = id => {
    const b = S.mix.buses[id];
    return b.muted || (!BUSES.find(x => x.id === id).input && soloOn() && !b.solo);
  };
  const hasHp = d => d === 'hp' || d === 'both';
  const hasSt = d => d === 'stream' || d === 'both';
  const appsOn = bus => S.apps.filter(a => a.bus === bus);

  // ---------- markup ----------

  const ticksHtml = (ticks, skipTop) =>
    ticks
      .slice(skipTop ? 1 : 0, -1)
      .map(([pos, db]) => `<span data-y="${(100 - pos) / 100}">${db > 0 ? '+' + db : db}</span>`)
      .join('');

  function destHtml(name) {
    return `<div class="mx-dest" role="group" aria-label="${name} destination">
        <button type="button" data-act="dest" data-dest="hp" aria-pressed="false" title="Headphones">${I.hp}<span class="rw-vh">Headphones</span></button>
        <button type="button" data-act="dest" data-dest="stream" aria-pressed="false" title="Stream">${REC}<span class="rw-vh">Stream</span></button>
        <button type="button" data-act="dest" data-dest="both" aria-pressed="false" title="Both">${I.hp}${REC}<span class="rw-vh">Both</span></button>
      </div>
      <p class="mx-dcap" data-b="dcap"></p>`;
  }

  function stripHtml(b) {
    if (b.input) {
      return `<div class="mx-strip mx-micstrip bus-mic" data-bus="mic" role="group" aria-label="Mic">
        <div class="mx-shead"><span class="dot"></span>${I.mic}<span>Mic</span><span class="mx-chatmic" data-b="chatmic" hidden>Chat Mic</span><span class="mx-badge" data-b="badge"></span></div>
        <p class="mx-auto">Gain</p>
        <div class="mx-faders mic">
          <div class="vmeter" aria-hidden="true"><i data-meter="mic"></i></div>
          <input type="range" class="fader" min="0" max="100" data-field="gain" aria-label="Mic gain">
          <div class="ticks" aria-hidden="true">${ticksHtml(GAIN_TICKS, true)}</div>
        </div>
        <div class="mx-ms">
          <button type="button" data-act="mute" aria-pressed="false" aria-label="Mic mute">M</button>
          <button type="button" data-act="fx" aria-pressed="false" aria-label="FX (Studio Voice)" title="Studio Voice (FX)">FX</button>
        </div>
        ${destHtml('Mic')}
        <button type="button" class="mx-side" data-act="sidetone" aria-pressed="false"><span>Sidetone</span><span data-b="side">Off</span></button>
      </div>`;
    }
    return `<div class="mx-strip bus-${b.id}" data-bus="${b.id}" role="group" aria-label="${b.name}">
      <div class="mx-shead"><span class="dot"></span><span>${b.name}</span><span class="mx-badge" data-b="badge"></span></div>
      <p class="mx-auto">${b.auto}</p>
      <div class="mx-faders" data-b="faders">
        <div class="vmeter" aria-hidden="true"><i data-meter="${b.id}-hp"></i></div>
        <input type="range" class="fader" min="0" max="100" data-field="hp" aria-label="${b.name} headphones level">
        <div class="ticks" aria-hidden="true">${ticksHtml(PLAY_TICKS)}</div>
        <input type="range" class="fader" min="0" max="100" data-field="st" aria-label="${b.name} stream level">
        <div class="vmeter" aria-hidden="true"><i data-meter="${b.id}-st"></i></div>
        <input type="range" class="fader mx-chatfader" min="0" max="100" data-field="chatVol" aria-label="${b.name} voice chat level" hidden>
      </div>
      <div class="mx-flabels" aria-hidden="true" data-b="flabels"><span>${I.hp}</span><span>${REC}</span><span class="mx-chatlabel" hidden title="Voice chat">VC</span></div>
      <button type="button" class="mx-link" data-act="link" aria-pressed="true"></button>
      <button type="button" class="mx-chatmute" data-act="chat-mute" aria-pressed="false" aria-label="${b.name}: Mute sounds in voice chat" title="Mute sounds in voice chat" hidden>M</button>
      <input type="range" class="hslider bal" min="-100" max="100" data-field="bal" aria-label="${b.name} balance">
      <div class="mx-ms">
        <button type="button" data-act="mute" aria-pressed="false" aria-label="${b.name} mute">M</button>
        <button type="button" data-act="solo" aria-pressed="false" aria-label="${b.name} solo">S</button>
      </div>
      ${destHtml(b.name)}
      <label class="mx-chat"><input type="checkbox" data-field="chat"> Voice chat</label>
      <label class="mx-vod"><input type="checkbox" data-field="vod"> Include in Twitch VOD</label>
      <div class="mx-chips" data-chips></div>
    </div>`;
  }

  const masterHtml = (id, name, sub, icon) => `<div class="mx-master" data-master="${id}">
      <div class="mx-mhead">${icon}<b>${name}</b><span class="sub">${sub}</span>
        <button type="button" class="rw-iconbtn" data-act="master-mute" aria-pressed="false" aria-label="${name} mute"></button></div>
      <input type="range" class="hslider" min="0" max="100" data-field="master" aria-label="${name} volume">
      <div class="hmeter" aria-hidden="true"><i data-meter="m-${id}"></i></div>
    </div>`;

  const pageWrap = (id, inner) =>
    `<section class="rw-page rw-p-${id}" role="tabpanel" id="rw-panel-${id}" aria-labelledby="rw-tab-${id}" tabindex="0" hidden>${inner}</section>`;

  const switchHtml = (field, label, extra = '') =>
    `<label class="rw-switch"><input type="checkbox" role="switch" data-field="${field}" ${extra}><span class="track"></span>${label}</label>`;

  const PAGE_HTML = {
    mixer: () => `<div class="mx-masters">
        ${masterHtml('hp', 'Headphones', 'What you hear', I.hp)}
        ${masterHtml('st', 'Stream', 'What viewers hear', '<span class="recdot" aria-hidden="true"></span>')}
      </div>
      <div class="mx-strips">${BUSES.map(stripHtml).join('')}</div>`,

    apps: () => `<div class="ap-top">
        <label class="ap-search">${I.search}<input type="search" placeholder="Search apps and rules…" data-field="search" aria-label="Search apps and rules"></label>
        ${switchHtml('auto-assign', 'Assign automatically')}
      </div>
      <div class="ap-cols">
        <div><h2>Playing now</h2><div class="ap-rows">${S.apps.map(appRowHtml).join('')}</div><p class="ap-empty" data-b="no-apps" hidden>No playing apps match your search.</p></div>
        <aside class="ap-rules"><h2>Saved rules</h2><p class="sub">New launches of these apps go straight to their bus.</p><div data-rules></div></aside>
      </div>`,

    scenes: () => `<h2 class="pg-title">Scenes</h2>
      <div class="sc-tools">
        <button type="button" class="rw-btn" data-act="scene-load">Load</button>
        <button type="button" class="rw-btn" data-act="scene-default">Set as Default</button>
        <button type="button" class="rw-btn" data-act="save-scene">Save</button>
      </div>
      <div class="sc-list">${S.order
        .map(
          (n, i) => `<button type="button" class="sc-row" data-act="scene-pick" data-scene="${esc(n)}" aria-pressed="false">
            <span class="num">${i + 1}</span><span><b>${esc(n)}</b><span class="state" data-b="state"></span></span><span class="tag" data-b="tag"></span></button>`,
        )
        .join('')}</div>
      <p class="sc-help" data-b="scene-help"></p>`,

    devices: () => `<div class="dv-grid">
        <div class="rw-card"><h2>${I.hp}Headphones</h2>
          <p class="sub">Where you hear the mix. Buses set to Headphones or Both play here.</p>
          <div role="radiogroup" aria-label="Headphones">${HP_DEVICES.map(
            (d, i) => `<label class="dv-opt no-meter"><input type="radio" name="rw-dev-hp" value="${i}" data-field="dev-hp"><span>${d}</span></label>`,
          ).join('')}</div>
          <label class="rw-check"><input type="checkbox" data-field="mono">Mono headphones</label>
          <p class="sub">Both ears hear the whole mix, for one earbud or hearing on one side. Only your headphones change; the stream stays stereo.</p>
        </div>
        <div class="rw-card"><h2>${I.mic}Mic</h2>
          <p class="sub">Speak and watch the meters to find the right one.</p>
          <div role="radiogroup" aria-label="Mic">${MIC_DEVICES.map(
            (d, i) => `<label class="dv-opt"><input type="radio" name="rw-dev-mic" value="${i}" data-field="dev-mic"><span>${d}</span><span class="hmeter" aria-hidden="true"><i data-meter="dev-${i}"></i></span></label>`,
          ).join('')}</div>
          <label class="rw-check"><input type="checkbox" data-field="fallback">Use another mic while mine is unplugged</label>
          <p class="sub" data-b="fallback"></p>
        </div>
      </div>`,

    voice: () => `<div class="sv">
        <div class="sv-head">${switchHtml('voice-on', '', 'aria-label="Studio Voice"')}
          <div><b>Studio Voice</b><p class="sub">Clean, clear voice for your stream and the apps you talk in. Reduces fans, keyboards and room noise. Your hardware mic is never changed.</p><p class="sub" data-b="voice-off">Your mic is used without filters.</p></div></div>
        <div class="rw-card sv-mic">${I.mic}<div><span class="sub">Mic</span><b data-b="mic-name"></b></div><button type="button" class="rw-linkbtn" data-act="goto" data-page="devices" aria-label="Change mic">Change</button></div>
        <div data-b="voice-body" class="sv">
          <h2>Sound</h2>
          <div class="rw-seg" role="radiogroup" aria-label="Sound">${Object.entries(SOUNDS)
            .map(([k, [n]]) => `<button type="button" role="radio" aria-checked="false" data-act="sound" data-sound="${k}">${n}</button>`)
            .join('')}</div>
          <p class="sub"><span data-b="sound-desc"></span><br>Reduces background noise; loud keyboards may still click. Use Check Mic to hear what viewers get.</p>
        </div>
        <h2>Check Your Mic</h2>
        <div class="rw-card sv-card">
          <div class="sv-row"><div><b>Record and play back</b><p class="sub">Records 5 seconds of your stream mic with Studio Voice (gain and filters), and plays it back in your headphones only. Viewers do not hear the playback. Toggle Studio Voice off and check again to compare.</p></div>
            <button type="button" class="rw-btn sv-check" data-act="check-mic"><span class="reddot" aria-hidden="true"></span><span data-b="check-label">Check Mic</span></button></div>
          <div class="sv-result"><p role="status" data-b="check-status"></p><span class="hmeter" aria-hidden="true"><i data-meter="check"></i></span></div>
          <div class="sv-row"><div><b>Hear yourself live</b><p class="sub">Your stream mic in your headphones as you talk (sidetone). It does not change what viewers hear.</p></div>${switchHtml('sidetone', '', 'aria-label="Hear yourself live"')}</div>
        </div>
        <h2>Filter the mic for</h2>
        <select data-field="scope" aria-label="Filter the mic for"><option value="all">The stream and every app</option><option value="stream">Only the stream</option></select>
        <p class="sub" data-b="scope-desc"></p>
      </div>`,

    obs: () => `<div class="ob">
        <h2 class="pg-title">OBS</h2>
        <div class="rw-card ob-ready">
          <header><h3>Stream readiness</h3><span class="rw-badge" data-b="obs-badge"></span></header>
          <b data-b="obs-title"></b>
          <p class="sub" data-b="obs-desc"></p>
        </div>
        <div class="rw-card ob-actions">
          <button type="button" class="rw-btn" data-act="obs-setup">${I.tune}Set Up OBS…</button>
          <button type="button" class="rw-btn" data-act="obs-undo">Undo OBS Changes</button>
          <button type="button" class="rw-btn" data-act="obs-check">${I.refresh}<span data-b="obs-check">Check Again</span></button>
        </div>
        <div class="rw-card sv-card">
          <h3>Recording tracks</h3>
          <p class="sub">Keep your existing OBS assignments, or choose a Rostrum bus to replace a track. Review the changes before applying them.</p>
          <div class="ob-tracks">
            <span class="th">OBS track</span><span class="th">Proposed setup</span><span class="th cur">Current OBS captures</span>
            ${TRACKS.map(
              n => `<b>Track ${n}</b><select data-field="track" data-track="${n}" aria-label="Track ${n} proposed setup">
                <option value="keep">Keep OBS assignments</option>${BUSES.map(b => `<option value="${b.id}">${b.name}</option>`).join('')}<option value="unused">Unused</option></select>
                <span class="cur" data-b="cur-${n}"></span>`,
            ).join('')}
          </div>
          <div class="ob-actions"><button type="button" class="rw-btn" data-act="tracks-review">Review Recording Changes…</button><button type="button" class="rw-btn" data-act="tracks-undo">Undo Recording Changes</button></div>
          <p class="sub" data-b="tracks-note"></p>
        </div>
        <div class="rw-card sv-card">
          <h3>When OBS switches scenes</h3>
          <p class="sub">Pick a Rostrum scene for an OBS scene, and Rostrum loads it as soon as OBS puts that scene on program, without asking.</p>
          <div class="ob-map">${OBS_SCENES.map(
            s => `<b>${s}</b><select data-field="obs-map" data-obs="${s}" aria-label="Rostrum scene for the OBS scene ${s}"><option value="none">No change</option>${S.order
              .map(n => `<option value="${esc(n)}">${esc(n)}</option>`)
              .join('')}</select>`,
          ).join('')}</div>
        </div>
      </div>`,

    settings: () => {
      const tabs = [['general', 'General'], ['audio', 'Audio'], ['hotkeys', 'Hotkeys'], ['integrations', 'Integrations'], ['application', 'Application']];
      const item = (field, label, sub, extra = '') => `<div class="st-item">${switchHtml(field, label, extra)}<p class="sub" ${sub.startsWith('data-') ? sub : ''}>${sub.startsWith('data-') ? '' : sub}</p></div>`;
      return `<h2 class="pg-title">Settings</h2>
        <div class="st-tabs" role="tablist" aria-label="Settings categories">${tabs
          .map(([k, n]) => `<button type="button" role="tab" id="rw-st-${k}" aria-controls="rw-stp-${k}" aria-selected="false" data-act="set-tab" data-tab="${k}">${n}</button>`)
          .join('')}</div>
        <div role="tabpanel" id="rw-stp-general" aria-labelledby="rw-st-general" data-stp="general">
          <div class="st-group"><h3>Startup</h3>
            ${item('set-login', 'Launch at login', 'Start Rostrum when you log in, so the mix is ready before Discord or OBS.')}
            ${item('set-tray', 'Start in tray', 'At login, start with the window hidden. Click the tray icon to show it.')}
            ${item('set-hideClose', 'Hide to tray when closed', 'Closing the window keeps Rostrum running in the tray, with hotkeys working.')}
          </div>
          <div class="st-group"><h3>Scenes and mixer</h3>
            ${item('set-autoSave', 'Save scene changes automatically', 'Fader, mute and destination changes save to the live scene a moment after you make them. Turn off to keep scenes fixed until you press Save.')}
            ${item('set-confirm', 'Confirm before switching scenes', 'data-b="confirm-sub"')}
            <div class="st-item"><span class="st-inline"><label for="rw-fade">Scene fade</label><select id="rw-fade" data-field="set-fade">${FADES.map(
              ([v, n]) => `<option value="${v}">${n}</option>`,
            ).join('')}</select></span><p class="sub">Bus and master levels glide to the new scene instead of jumping. The mic always switches at once.</p></div>
            ${item('set-scroll', 'Scroll to adjust faders', 'Turn off if you scroll the page and move faders by accident.')}
          </div>
        </div>
        <div role="tabpanel" id="rw-stp-audio" aria-labelledby="rw-st-audio" data-stp="audio" hidden>
          <div class="st-group"><h3>Auto-ducking</h3>
            ${item('set-ducking', 'Turn Music down while you speak', 'Music drops while your mic hears speech and comes back when you stop. Watch the Music strip on the Mixer page.')}
          </div>
        </div>
        <div role="tabpanel" id="rw-stp-hotkeys" aria-labelledby="rw-st-hotkeys" data-stp="hotkeys" hidden>
          <div class="st-group"><h3>Global hotkeys</h3>
            <div class="st-keys"><span>Push to talk</span><kbd>Not set</kbd><span>Mic mute</span><kbd>Meta+Shift+M</kbd><span>Panic mute</span><kbd>Meta+Shift+Esc</kbd>${S.order
              .map((n, i) => `<span>Load scene ${i + 1}: ${esc(n)}</span><kbd>Meta+F${i + 1}</kbd>`)
              .join('')}</div>
            <p class="sub">Sample shortcuts. They also work from Stream Deck buttons through the <code>rostrum</code> command.</p>
          </div>
        </div>
        <div role="tabpanel" id="rw-stp-integrations" aria-labelledby="rw-st-integrations" data-stp="integrations" hidden>
          <div class="st-group"><h3>OBS</h3>
            ${item('set-follow', 'Follow OBS while it runs', 'Shows LIVE and REC badges and switches scenes with OBS. Turn off to connect only while the OBS page is open.')}
          </div>
          <div class="st-group"><h3>OpenDeck</h3><p class="sub">Toggle mic, Panic mute, Switch scene, Toggle bus mute, Volume down, Volume up, Studio Voice or Push to talk from a deck. Install the bundled plugin here in the app.</p></div>
        </div>
        <div role="tabpanel" id="rw-stp-application" aria-labelledby="rw-st-application" data-stp="application" hidden>
          <div class="st-group"><h3>Updates</h3>
            ${item('set-updates', 'Check for updates', 'Once a day, ask getrostrum.dev and GitHub for a newer release.')}
            ${item('set-autoInstall', 'Install updates automatically', 'AppImages download the update, check its checksum and replace themselves.')}
          </div>
          <div class="st-group"><h3>Crash reports</h3>
            <span class="st-inline"><label for="rw-crash">After a crash</label><select id="rw-crash" data-field="set-crash"><option value="ask">Ask before sending</option><option value="never">Never send</option></select></span>
            <p class="sub">A report holds only the crash location and software versions. You can read it first.</p>
          </div>
        </div>`;
    },
  };

  function appRowHtml(a) {
    return `<div class="ap-row app-${a.id}" data-app="${a.id}">
      <span class="av" aria-hidden="true">${a.letter}</span>
      <div class="ap-name"><b>${esc(a.name)}</b><span>${a.kind}</span></div>
      <span class="ap-how" data-b="how"></span>
      <span class="hmeter" aria-hidden="true"><i data-meter="app-${a.id}"></i></span>
      <span class="ap-sel" data-b="sel"><select data-field="app-bus" aria-label="${esc(a.name)} bus">${PLAY.map(
        b => `<option value="${b.id}">${b.name}</option>`,
      ).join('')}</select></span>
      ${switchHtml('app-always', 'Always')}
      ${I.speaker}
      <input type="range" class="hslider" min="0" max="100" data-field="app-vol" aria-label="${esc(a.name)} volume">
    </div>`;
  }

  function windowHtml() {
    return `<div class="rw" data-rw>
      <div class="rw-head">
        <div class="rw-brand"><img src="favicon.svg" alt="" width="20" height="20"><span>Rostrum</span></div>
        <button type="button" class="rw-scenebtn" data-act="menu" data-menu="scene" aria-haspopup="menu" aria-expanded="false">
          <span class="k">Scene</span><b data-b="scene-name"></b>${I.chev}</button>
        <span class="rw-headfill"></span>
        <button type="button" class="rw-micbtn" data-act="mic-toggle" title="Click to mute or unmute"><span class="led" aria-hidden="true"></span>${I.mic}<span data-b="mic-label"></span></button>
        <button type="button" class="rw-iconbtn" data-act="menu" data-menu="main" aria-haspopup="menu" aria-expanded="false" aria-label="Menu">${I.menu}</button>
      </div>
      <div class="rw-body">
        <nav class="rw-side" aria-label="Pages">
          <div class="rw-tabs" role="tablist" aria-orientation="vertical" aria-label="Pages">${PAGES.map(
            p => `<button type="button" class="rw-tab" role="tab" id="rw-tab-${p.id}" aria-controls="rw-panel-${p.id}" aria-selected="false" tabindex="-1" data-act="tab" data-page="${p.id}" aria-label="${p.label}">${p.icon}<span class="rw-tab-label">${p.label}</span></button>`,
          ).join('')}</div>
          <button type="button" class="rw-collapse" data-act="collapse">${I.collapse}<span data-b="collapse"></span></button>
        </nav>
        <div class="rw-main">${PAGES.map(p => pageWrap(p.id, PAGE_HTML[p.id]())).join('')}</div>
      </div>
      <div class="rw-status">
        <span>${I.hp}<span data-b="st-hp"></span></span>
        <span>${I.mic}<span data-b="st-mic"></span></span>
        <span class="ok">${I.check}PipeWire OK</span>
      </div>
      <div class="rw-layer" data-layer></div>
      <div class="rw-toast" role="status" aria-live="polite" data-toast></div>
    </div>`;
  }

  // ---------- render ----------

  let rw, layer, toastEl, host;
  const meters = {};
  const memo = new Map();

  function render() {
    host.innerHTML = windowHtml();
    rw = host.querySelector('[data-rw]');
    layer = rw.querySelector('[data-layer]');
    toastEl = rw.querySelector('[data-toast]');
    for (const k in meters) delete meters[k];
    for (const el of rw.querySelectorAll('[data-meter]')) {
      meters[el.dataset.meter] = { el, page: el.closest('.rw-page').id.replace('rw-panel-', ''), shown: -1, disp: -Infinity };
    }
    for (const t of rw.querySelectorAll('.ticks span')) t.style.top = `calc(8px + (100% - 16px) * ${t.dataset.y})`;
    memo.clear();
    io.disconnect();
    io.observe(rw);
  }

  const $ = (root, sel) => root.querySelector(sel);
  const bind = (root, key) => root.querySelector(`[data-b="${key}"]`);
  const setText = (el, t) => {
    if (el && el.textContent !== t) el.textContent = t;
  };
  const setAttr = (el, a, v) => {
    if (el && el.getAttribute(a) !== String(v)) el.setAttribute(a, v);
  };
  const setVal = (el, v) => {
    if (el && el.value !== String(v)) el.value = String(v);
    if (el && el.classList.contains('hslider')) {
      const min = +el.min, max = +el.max;
      el.style.setProperty('--v', `${((v - min) / (max - min)) * 100}%`);
    }
  };
  const setChecked = (el, v) => {
    if (el && el.checked !== v) el.checked = v;
  };
  const once = (key, sig, fn) => {
    if (memo.get(key) !== sig) {
      memo.set(key, sig);
      fn();
    }
  };

  function sync() {
    syncShell();
    syncMixer();
    syncApps();
    syncScenes();
    syncDevices();
    syncVoice();
    syncObs();
    syncSettings();
    syncFlow();
    if (reduced) drawMeters(0);
  }

  function syncShell() {
    rw.classList.toggle('is-collapsed', S.collapsed);
    for (const tab of rw.querySelectorAll('.rw-tab')) {
      const on = tab.dataset.page === S.page;
      setAttr(tab, 'aria-selected', on);
      setAttr(tab, 'tabindex', on ? 0 : -1);
      setAttr(tab, 'title', S.collapsed ? tab.getAttribute('aria-label') : '');
    }
    for (const p of PAGES) {
      const panel = $(rw, `#rw-panel-${p.id}`);
      if (panel.hidden !== (p.id !== S.page)) panel.hidden = p.id !== S.page;
    }
    setText(bind(rw, 'collapse'), S.collapsed ? 'Expand Sidebar' : 'Collapse Sidebar');
    const collapseBtn = $(rw, '.rw-collapse');
    setAttr(collapseBtn, 'aria-label', S.collapsed ? 'Expand Sidebar' : 'Collapse Sidebar');
    once('scene-name', S.active + S.dirty, () => {
      bind(rw, 'scene-name').innerHTML = esc(S.active) + (S.dirty ? ' <span class="dirty" title="Unsaved fader moves">•</span>' : '');
    });
    const micMuted = S.mix.buses.mic.muted;
    $(rw, '.rw-micbtn').classList.toggle('is-muted', micMuted);
    setText(bind(rw, 'mic-label'), micMuted ? 'Mic muted' : 'Mic live');
    setText(bind(rw, 'st-hp'), `Headphones: ${HP_DEVICES[S.dev.hp]}`);
    setText(bind(rw, 'st-mic'), `Mic: ${MIC_DEVICES[S.dev.mic]}`);
  }

  const DCAP = { hp: 'Headphones only', stream: 'Stream only', both: 'Headphones + Stream' };

  function syncMixer() {
    const page = $(rw, '#rw-panel-mixer');
    for (const id of ['hp', 'st']) {
      const m = S.mix.masters[id];
      const box = $(page, `[data-master="${id}"]`);
      box.classList.toggle('is-muted', m.muted);
      setVal($(box, '[data-field="master"]'), m.level);
      const btn = $(box, '[data-act="master-mute"]');
      setAttr(btn, 'aria-pressed', m.muted);
      once(`mm-${id}`, m.muted, () => (btn.innerHTML = m.muted ? I.speakerOff : I.speaker));
    }
    for (const strip of page.querySelectorAll('.mx-strip')) {
      const id = strip.dataset.bus;
      const b = S.mix.buses[id];
      const isMic = id === 'mic';
      const dimmed = !isMic && soloOn() && !b.solo && !b.muted;
      strip.classList.toggle('is-muted', b.muted);
      strip.classList.toggle('is-dimmed', dimmed);
      const badge = bind(strip, 'badge');
      let text = '', cls = '';
      if (b.muted) [text, cls] = ['Muted', 'muted'];
      else if (b.solo) [text, cls] = ['Solo', 'solo'];
      else if (dimmed) [text, cls] = ['Dimmed by solo', 'dimmed'];
      else if (id === 'music' && ducked) [text, cls] = ['Ducked', 'ducked'];
      setText(badge, text);
      badge.className = `mx-badge ${cls}`;
      setAttr($(strip, '[data-act="mute"]'), 'aria-pressed', b.muted);
      for (const d of strip.querySelectorAll('[data-act="dest"]')) setAttr(d, 'aria-pressed', d.dataset.dest === b.dest);
      setText(bind(strip, 'dcap'), DCAP[b.dest]);
      if (isMic) {
        setVal($(strip, '[data-field="gain"]'), b.gain);
        setAttr($(strip, '[data-act="fx"]'), 'aria-pressed', S.voice.on);
        setAttr($(strip, '[data-act="sidetone"]'), 'aria-pressed', S.voice.sidetone);
        setText(bind(strip, 'side'), S.voice.sidetone ? 'On' : 'Off');
        const chatMicOn = PLAY.some(p => S.mix.buses[p.id].chat);
        const chatMic = bind(strip, 'chatmic');
        chatMic.hidden = !chatMicOn;
        chatMic.title = chatMicOn
          ? 'Apps that record your mic get your voice plus the sounds you send to voice chat'
          : '';
        continue;
      }
      setVal($(strip, '[data-field="hp"]'), b.hp);
      setVal($(strip, '[data-field="st"]'), b.st);
      setVal($(strip, '[data-field="bal"]'), b.bal);
      setAttr($(strip, '[data-act="solo"]'), 'aria-pressed', b.solo);
      const link = $(strip, '[data-act="link"]');
      setAttr(link, 'aria-pressed', b.linked);
      once(`link-${id}`, b.linked, () => {
        link.innerHTML = (b.linked ? I.link : I.unlink) + `<span class="rw-vh">Link Headphones and Stream</span>`;
        link.title = b.linked ? 'Unlink' : 'Link Headphones and Stream';
      });
      const chatOn = !!b.chat;
      strip.classList.toggle('has-chat', chatOn);
      setChecked($(strip, '[data-field="chat"]'), chatOn);
      const chatFader = $(strip, '[data-field="chatVol"]');
      const chatLabel = $(strip, '.mx-chatlabel');
      const chatMute = $(strip, '[data-act="chat-mute"]');
      chatFader.hidden = !chatOn;
      chatLabel.hidden = !chatOn;
      chatMute.hidden = !chatOn;
      if (chatOn) {
        setVal(chatFader, b.chatVol);
        setAttr(chatMute, 'aria-pressed', b.chatMuted);
        chatFader.disabled = b.chatMuted || b.muted;
      }
      const vod = $(strip, '[data-field="vod"]');
      setChecked(vod, b.vod);
      vod.disabled = !hasSt(b.dest);
      vod.closest('.mx-vod').classList.toggle('is-off', !hasSt(b.dest));
      const on = appsOn(id);
      once(`chips-${id}`, on.map(a => a.id).join(), () => {
        const box = $(strip, '[data-chips]');
        box.classList.toggle('is-empty', !on.length);
        box.innerHTML = on.length
          ? on
              .map(
                a => `<div class="mx-chip app-${a.id}" draggable="true" data-app="${a.id}"><span class="av" aria-hidden="true">${a.letter}</span><span class="an">${esc(a.name)}</span>
                <button type="button" class="rw-iconbtn" data-act="menu" data-menu="chip" data-app="${a.id}" aria-haspopup="menu" aria-expanded="false" aria-label="Move ${esc(a.name)} to another bus">${I.more}</button></div>`,
              )
              .join('')
          : 'Drop an app here';
      });
    }
  }

  function syncApps() {
    const page = $(rw, '#rw-panel-apps');
    setChecked($(page, '[data-field="auto-assign"]'), S.autoAssign);
    const q = S.search.trim().toLowerCase();
    let shown = 0;
    for (const row of page.querySelectorAll('.ap-row')) {
      const a = S.apps.find(x => x.id === row.dataset.app);
      const match = !q || a.name.toLowerCase().includes(q) || busName(a.bus).toLowerCase().includes(q);
      row.hidden = !match;
      shown += match;
      setVal($(row, 'select'), a.bus);
      bind(row, 'sel').className = `ap-sel bus-${a.bus}`;
      const how = bind(row, 'how');
      setText(how, { auto: 'Auto', rule: 'Rule', manual: 'Manual' }[a.how]);
      how.className = `ap-how ${a.how}`;
      const always = $(row, '[data-field="app-always"]');
      setChecked(always, a.always);
      setAttr(always, 'aria-label', `Always send ${a.name} to ${busName(a.bus)}`);
      setVal($(row, '[data-field="app-vol"]'), a.vol);
    }
    bind(page, 'no-apps').hidden = shown > 0;
    const rules = S.apps.filter(a => a.always && (!q || a.name.toLowerCase().includes(q) || busName(a.bus).toLowerCase().includes(q)));
    once('rules', rules.map(a => a.id + a.bus).join() + '|' + S.apps.some(a => a.always), () => {
      $(page, '[data-rules]').innerHTML = rules.length
        ? rules
            .map(
              a => `<div class="ap-rule"><b>${esc(a.name)} → ${busName(a.bus)}</b><span class="sub">name is “${esc(a.name)}” · playing now</span>
              <button type="button" class="rw-btn" data-act="remove-rule" data-app="${a.id}" aria-label="Delete the rule for ${esc(a.name)}">Delete rule</button></div>`,
            )
            .join('')
        : S.apps.some(a => a.always)
          ? `<div class="ap-norules">${I.funnel}<b>No rules match your search</b></div>`
          : `<div class="ap-norules">${I.funnel}<b>No rules yet</b><span>Assign a playing app with Always on and it gets a rule.</span></div>`;
    });
  }

  function syncScenes() {
    const page = $(rw, '#rw-panel-scenes');
    for (const row of page.querySelectorAll('.sc-row')) {
      const n = row.dataset.scene;
      setAttr(row, 'aria-pressed', n === S.picked);
      const st = bind(row, 'state');
      const active = n === S.active;
      setText(st, active ? (S.dirty ? 'Active, unsaved fader moves' : 'Active now') : '');
      st.className = `state ${active ? (S.dirty ? 'dirty' : 'active') : ''}`;
      setText(bind(row, 'tag'), n === S.def ? 'Default on launch' : `Load scene ${S.order.indexOf(n) + 1}`);
    }
    $(page, '[data-act="scene-load"]').disabled = S.picked === S.active && !S.dirty;
    setText($(page, '[data-act="scene-load"]'), `Load ${S.picked}`);
    $(page, '[data-act="scene-default"]').disabled = S.picked === S.def;
    const save = $(page, '[data-act="save-scene"]');
    save.hidden = S.set.autoSave;
    save.disabled = !S.dirty;
    setText(
      bind(page, 'scene-help'),
      S.set.autoSave
        ? 'Selecting a scene does not change your mix. Press Load, or switch from the header. Changes to the live scene save automatically, and the default scene loads when Rostrum starts.'
        : 'Selecting a scene does not change your mix. Press Load, or switch from the header. Save keeps fader moves in the live scene, and the default scene loads when Rostrum starts.',
    );
  }

  function syncDevices() {
    const page = $(rw, '#rw-panel-devices');
    for (const r of page.querySelectorAll('[data-field="dev-hp"]')) setChecked(r, +r.value === S.dev.hp);
    for (const r of page.querySelectorAll('[data-field="dev-mic"]')) setChecked(r, +r.value === S.dev.mic);
    setChecked($(page, '[data-field="mono"]'), S.dev.mono);
    setChecked($(page, '[data-field="fallback"]'), S.dev.fallback);
    setText(
      bind(page, 'fallback'),
      S.dev.fallback
        ? 'If your mic is unplugged, the system default mic goes to stream until it comes back. That can be a webcam or laptop mic.'
        : 'If your mic is unplugged, the stream mic stays silent until it comes back, so no other mic goes live by surprise.',
    );
  }

  function syncVoice() {
    const page = $(rw, '#rw-panel-voice');
    setChecked($(page, '[data-field="voice-on"]'), S.voice.on);
    bind(page, 'voice-off').hidden = S.voice.on;
    bind(page, 'voice-body').classList.toggle('sv-off', !S.voice.on);
    for (const b of page.querySelectorAll('[data-act="sound"]')) {
      setAttr(b, 'aria-checked', b.dataset.sound === S.voice.sound);
      b.disabled = !S.voice.on;
    }
    setText(bind(page, 'mic-name'), MIC_DEVICES[S.dev.mic]);
    setText(bind(page, 'sound-desc'), SOUNDS[S.voice.sound][1]);
    setChecked($(page, '[data-field="sidetone"]'), S.voice.sidetone);
    setVal($(page, '[data-field="scope"]'), S.voice.scope);
    setText(
      bind(page, 'scope-desc'),
      S.voice.scope === 'all'
        ? 'Discord, browsers and other apps that record your mic get Studio Voice. Audio tools and recorders keep your plain mic unless you choose otherwise below.'
        : 'Only your stream mic is filtered. Apps record your plain mic unless you choose otherwise below.',
    );
    const c = S.check;
    const btn = $(page, '[data-act="check-mic"]');
    btn.classList.toggle('is-busy', c.phase !== 'idle');
    setText(bind(page, 'check-label'), c.phase === 'idle' ? 'Check Mic' : 'Stop');
    const status = bind(page, 'check-status');
    const msg = { recording: 'Recording… talk now', playing: 'Playing it back in your headphones.', idle: c.result }[c.phase];
    setText(status, msg);
    status.className = c.phase === 'idle' && c.result ? (c.result.startsWith('Good') ? 'good' : 'warn') : '';
  }

  function syncObs() {
    const page = $(rw, '#rw-panel-obs');
    const o = S.obs;
    const badge = bind(page, 'obs-badge');
    once('obs-badge', o.ready, () => {
      badge.className = `rw-badge ${o.ready ? 'ok' : 'warn'}`;
      badge.innerHTML = o.ready ? `${I.check}Ready` : `${I.warn}Needs setup`;
    });
    setText(bind(page, 'obs-title'), o.ready ? 'OBS records through Rostrum.' : "OBS isn't recording through Rostrum yet.");
    setText(
      bind(page, 'obs-desc'),
      o.ready
        ? 'OBS captures Rostrum Stream Mix on track 1, Rostrum VOD Mix on track 2 and Rostrum Mic on tracks 1 and 2.'
        : 'OBS is closed, so Rostrum will edit its scene collection. The changes show up the next time OBS starts.',
    );
    $(page, '[data-act="obs-setup"]').hidden = o.ready;
    $(page, '[data-act="obs-undo"]').hidden = !o.ready;
    $(page, '[data-act="obs-check"]').disabled = o.checking;
    setText(bind(page, 'obs-check'), o.checking ? 'Checking…' : 'Check Again');
    for (const n of TRACKS) {
      const sel = $(page, `[data-track="${n}"]`);
      setVal(sel, o.tracks[n]);
      sel.disabled = !o.ready;
      const cur = o.applied[n];
      setText(
        bind(page, `cur-${n}`),
        !o.ready ? 'Assignments unavailable' : cur === 'keep' ? 'Your own OBS sources' : cur === 'unused' ? 'Unused' : `Rostrum ${busName(cur)}`,
      );
    }
    const pending = TRACKS.some(n => o.tracks[n] !== o.applied[n]);
    $(page, '[data-act="tracks-review"]').disabled = !o.ready || !pending;
    $(page, '[data-act="tracks-undo"]').disabled = !o.ready || TRACKS.every(n => o.applied[n] === 'keep');
    setText(
      bind(page, 'tracks-note'),
      o.ready ? 'Tracks 1 and 2 keep the live and VOD mixes.' : 'Set up OBS first. Then choose what tracks 3 to 6 record.',
    );
    for (const s of OBS_SCENES) setVal($(page, `[data-obs="${s}"]`), o.map[s]);
  }

  function syncSettings() {
    const page = $(rw, '#rw-panel-settings');
    for (const t of page.querySelectorAll('[data-act="set-tab"]')) {
      const on = t.dataset.tab === S.set.tab;
      setAttr(t, 'aria-selected', on);
      setAttr(t, 'tabindex', on ? 0 : -1);
    }
    for (const p of page.querySelectorAll('[data-stp]')) p.hidden = p.dataset.stp !== S.set.tab;
    for (const k of ['login', 'tray', 'hideClose', 'autoSave', 'confirm', 'scroll', 'ducking', 'follow', 'updates', 'autoInstall']) {
      setChecked($(page, `[data-field="set-${k}"]`), S.set[k]);
    }
    const confirm = $(page, '[data-field="set-confirm"]');
    confirm.disabled = S.set.autoSave;
    setText(
      bind(page, 'confirm-sub'),
      S.set.autoSave ? 'Not needed while scene changes save automatically.' : 'Ask before a scene switch discards fader moves you have not saved.',
    );
    setVal($(page, '[data-field="set-fade"]'), S.set.fade);
    setVal($(page, '[data-field="set-crash"]'), S.set.crash);
  }

  // ---------- the routing diagram further down the page ----------

  function routes() {
    const out = {};
    for (const b of BUSES) {
      const st = S.mix.buses[b.id];
      const quiet = silent(b.id);
      const hp = (hasHp(st.dest) || (b.input && S.voice.sidetone)) && !quiet;
      const live = hasSt(st.dest) && !quiet;
      out[b.id] = { hp, live, vod: live && (b.input || st.vod), quiet };
    }
    return out;
  }

  function sourceLabel(bus) {
    if (bus === 'mic') return 'Your mic';
    const on = appsOn(bus);
    if (!on.length) return 'No apps';
    const first = on[0].name;
    return on.length > 1 ? `${first} +${on.length - 1}` : first;
  }

  function flowSig() {
    const r = routes();
    return (
      BUSES.map(b => `${b.id}:${+r[b.id].hp}${+r[b.id].live}${+r[b.id].vod}${+r[b.id].quiet}:${sourceLabel(b.id)}`).join('|') +
      `|${+S.mix.masters.hp.muted}${+S.mix.masters.st.muted}`
    );
  }

  let defaultFlowSig = '';

  function syncFlow() {
    if (!flow) return;
    once('flow', flowSig(), () => {
      const r = routes();
      for (const b of BUSES) {
        for (const out of ['hp', 'live', 'vod']) {
          for (const p of flow.querySelectorAll(`[data-route="${b.id}-${out}"]`)) p.classList.toggle('is-off', !r[b.id][out]);
        }
        for (const g of flow.querySelectorAll(`.sf-bus.sf-k-${b.id}`)) g.classList.toggle('is-muted', r[b.id].quiet);
        for (const t of flow.querySelectorAll(`[data-src="${b.id}"]`)) t.textContent = sourceLabel(b.id);
      }
      for (const g of flow.querySelectorAll('.sf-o-hp')) g.classList.toggle('is-muted', S.mix.masters.hp.muted);
      for (const g of flow.querySelectorAll('.sf-o-live, .sf-o-vod')) g.classList.toggle('is-muted', S.mix.masters.st.muted);
      flow.classList.toggle('is-live', flowSig() !== defaultFlowSig);
    });
  }

  // ---------- meters ----------

  let ducked = false;
  const jitter = a => (reduced ? 0 : (Math.random() - 0.5) * a);
  const talk = (t, o) => {
    if (reduced) return -12;
    const phrase = Math.sin((t + o) * 0.8) + 0.6 * Math.sin((t + o) * 2.1);
    return phrase > 0.1 ? -8 - 14 * Math.abs(Math.sin((t + o) * 7.3) * Math.sin((t + o) * 3.1)) : -64 + jitter(4);
  };
  const PROFILE = {
    lumen: t => -14 + (reduced ? 0 : 4 * Math.sin(t * 1.7) + 2 * Math.sin(t * 5.3)) + jitter(3),
    discord: t => talk(t, 11),
    spotify: t => -13 + (reduced ? 0 : 3 * Math.abs(Math.sin(t * Math.PI * 2))) + jitter(2),
    streamerbot: t => (reduced || t % 9 < 1.4 ? -9 + jitter(3) : -80),
    firefox: t => -24 + (reduced ? 0 : 3 * Math.sin(t * 0.9)) + jitter(3),
  };

  const micPostAt = t => {
    const mic = S.mix.buses.mic;
    return mic.muted ? -Infinity : talk(t, 0) + posToDb(mic.gain, GAIN_TICKS);
  };

  function levels(t) {
    const L = {};
    const appLvl = a => PROFILE[a.id](t) + (a.vol > 0 ? 20 * Math.log10(a.vol / 100) : -Infinity);
    const mic = S.mix.buses.mic;
    const micRaw = talk(t, 0);
    const micPost = mic.muted ? -Infinity : micRaw + posToDb(mic.gain, GAIN_TICKS);
    L.mic = micPost;
    const nowDucked = S.set.ducking && micPost > -30;
    if (nowDucked !== ducked) {
      ducked = nowDucked;
      syncMixer();
    }
    const hpSends = [], stSends = [];
    for (const b of PLAY) {
      const st = S.mix.buses[b.id];
      const src = powerSum(appsOn(b.id).map(appLvl)) + (b.id === 'music' && ducked ? -12 : 0);
      const quiet = silent(b.id);
      const hp = quiet || !hasHp(st.dest) ? -Infinity : src + posToDb(st.hp, PLAY_TICKS);
      const sm = quiet || !hasSt(st.dest) ? -Infinity : src + posToDb(st.st, PLAY_TICKS);
      L[`${b.id}-hp`] = hp;
      L[`${b.id}-st`] = sm;
      hpSends.push(hp);
      stSends.push(sm);
    }
    if (hasHp(mic.dest) || S.voice.sidetone) hpSends.push(micPost - 6);
    const m = S.mix.masters;
    L['m-hp'] = m.hp.muted ? -Infinity : powerSum(hpSends) + posToDb(m.hp.level, PLAY_TICKS);
    L['m-st'] = m.st.muted ? -Infinity : powerSum(stSends) + posToDb(m.st.level, PLAY_TICKS);
    for (const a of S.apps) L[`app-${a.id}`] = appLvl(a);
    MIC_DEVICES.forEach((_, i) => (L[`dev-${i}`] = i === S.dev.mic ? micRaw : -58 + jitter(6)));
    L.check = S.check.phase === 'idle' ? -Infinity : micPost;
    return L;
  }

  let lastT = 0;
  function drawMeters(t) {
    const L = levels(t);
    const dt = Math.min(0.1, Math.max(0, t - lastT));
    lastT = t;
    for (const key in meters) {
      const m = meters[key];
      if (m.page !== S.page) continue;
      const target = L[key] ?? -Infinity;
      m.disp = reduced ? target : Math.max(target, (m.disp > -100 ? m.disp : -100) - 36 * dt);
      const pct = Math.round(dbToPos(m.disp) * 2) / 2;
      if (pct !== m.shown) {
        m.shown = pct;
        m.el.style.setProperty('--lvl', `${pct}%`);
      }
    }
  }

  let raf = 0;
  let inView = true;
  const running = () => inView && !document.hidden && !reduced;
  function frame(now) {
    raf = 0;
    if (!running()) return;
    drawMeters(now / 1000);
    raf = requestAnimationFrame(frame);
  }
  const kick = () => {
    if (!raf && running()) raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver(entries => {
    inView = entries.some(e => e.isIntersecting);
    kick();
  });

  // ---------- scenes ----------

  let tween = 0;
  let tweenTo = null;
  const stopTween = () => {
    if (tween) cancelAnimationFrame(tween);
    tween = 0;
    tweenTo = null;
  };
  // Jump a running scene fade to its end, so an edit made during it is kept and never saved half-faded.
  const finishTween = () => {
    const z = tweenTo;
    stopTween();
    if (!z) return;
    for (const b of PLAY) {
      const cur = S.mix.buses[b.id], to = z.buses[b.id];
      Object.assign(cur, { hp: to.hp, st: to.st, bal: to.bal });
    }
    for (const id of ['hp', 'st']) S.mix.masters[id].level = z.masters[id].level;
  };

  function changed() {
    finishTween();
    if (S.set.autoSave) S.scenes[S.active] = sceneOf(S.mix);
    else S.dirty = true;
    sync();
  }

  function loadScene(name) {
    stopTween();
    const target = clone(S.scenes[name]);
    const from = clone(S.mix);
    S.active = name;
    S.picked = name;
    S.dirty = false;
    const ms = reduced ? 0 : S.set.fade;
    for (const b of BUSES) {
      const now = S.mix.buses[b.id], to = target.buses[b.id];
      Object.assign(now, { muted: to.muted, dest: to.dest, vod: to.vod, linked: to.linked, gain: to.gain, solo: false });
      if (b.input || !ms) Object.assign(now, to);
    }
    for (const id of ['hp', 'st']) S.mix.masters[id].muted = target.masters[id].muted;
    if (!ms) S.mix = target;
    toast(`Loaded “${name}”`);
    sync();
    if (!ms) return;
    const t0 = performance.now();
    const lerp = (a, b, k) => Math.round(a + (b - a) * k);
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      for (const b of PLAY) {
        const cur = S.mix.buses[b.id], a = from.buses[b.id], z = target.buses[b.id];
        cur.hp = lerp(a.hp, z.hp, e);
        cur.st = lerp(a.st, z.st, e);
        cur.bal = lerp(a.bal, z.bal, e);
      }
      for (const id of ['hp', 'st']) {
        S.mix.masters[id].level = lerp(from.masters[id].level, target.masters[id].level, e);
      }
      syncMixer();
      if (k < 1) tween = requestAnimationFrame(step);
      else {
        stopTween();
        sync();
      }
    };
    tweenTo = target;
    tween = requestAnimationFrame(step);
  }

  function requestLoad(name) {
    if (S.dirty && S.set.confirm && !S.set.autoSave) {
      openDialog({
        title: `Load “${name}”?`,
        body: '<p>Your fader moves in the current scene are not saved. Loading another scene discards them.</p>',
        ok: 'Load Anyway',
        onOk: () => loadScene(name),
      });
    } else loadScene(name);
  }

  function saveScene() {
    S.scenes[S.active] = sceneOf(S.mix);
    S.dirty = false;
    toast(`Saved “${S.active}”`);
    sync();
  }

  // ---------- apps ----------

  function moveApp(id, to, focusChip) {
    const a = S.apps.find(x => x.id === id);
    if (!a || a.bus === to) return;
    a.bus = to;
    a.how = a.always ? 'rule' : 'manual';
    toast(`${a.name} moved to ${busName(to)}`);
    sync();
    if (focusChip) $(rw, `.mx-chip[data-app="${id}"] .rw-iconbtn`)?.focus();
  }

  // ---------- Check Mic (simulated, no microphone access) ----------

  let checkTimer = 0;
  let obsTimer = 0;
  let checkSampler = 0;
  function startCheck() {
    clearTimeout(checkTimer);
    clearInterval(checkSampler);
    S.check = { phase: 'recording', peak: -Infinity, result: '' };
    syncVoice();
    checkSampler = setInterval(() => {
      S.check.peak = Math.max(S.check.peak, micPostAt(performance.now() / 1000));
    }, 50);
    checkTimer = setTimeout(() => {
      clearInterval(checkSampler);
      S.check.phase = 'playing';
      syncVoice();
      checkTimer = setTimeout(finishCheck, 5000);
    }, 5000);
  }

  function finishCheck() {
    const p = S.check.peak;
    const db = isFinite(p) ? `${Math.round(p)} dBFS` : 'silence';
    let result;
    if (!(p > -45)) result = `Rostrum heard almost nothing (loudest: ${db}). Check that the right mic is chosen on the Devices page and that it is not muted on the device itself.`;
    else if (p < -20) result = `Quiet: your loudest moment was ${db}. Raise the mic gain on the mixer, or move closer to the mic.`;
    else if (p > -2) result = `Too loud: it reached ${db} and may distort. Lower the mic gain on the mixer, or turn on the limiter.`;
    else result = `Good level: your loudest moment was ${db}.`;
    S.check = { phase: 'idle', peak: -Infinity, result: `${result} (Simulated.)` };
    syncVoice();
  }

  function stopCheck() {
    clearTimeout(checkTimer);
    clearInterval(checkSampler);
    S.check = { phase: 'idle', peak: -Infinity, result: '' };
    syncVoice();
  }

  // ---------- menus, dialog, toast ----------

  let menu = null;
  let dialog = null;

  function menuItems(btn) {
    const kind = btn.dataset.menu;
    if (kind === 'scene') {
      return [
        ...S.order.map(n => ({ text: n, act: 'load-scene', data: { scene: n }, checked: n === S.active })),
        { sep: true },
        { text: 'Save Scene', act: 'save-scene', disabled: S.set.autoSave || !S.dirty },
        { text: 'Manage Scenes…', act: 'goto', data: { page: 'scenes' } },
      ];
    }
    if (kind === 'main') {
      return [
        { text: 'Save Scene', act: 'save-scene', disabled: S.set.autoSave || !S.dirty },
        { text: 'Manage Scenes…', act: 'goto', data: { page: 'scenes' } },
        { text: 'Settings', act: 'goto', data: { page: 'settings' } },
      ];
    }
    const a = S.apps.find(x => x.id === btn.dataset.app);
    return [{ label: 'Move to' }, ...PLAY.filter(b => b.id !== a.bus).map(b => ({ text: b.name, dot: b.id, act: 'move-app', data: { app: a.id, to: b.id } }))];
  }

  function openMenu(btn) {
    const wasOpen = menu && menu.btn === btn;
    closeMenu(false);
    if (wasOpen) return;
    const el = document.createElement('div');
    el.className = 'rw-menu';
    el.setAttribute('role', 'menu');
    el.setAttribute('aria-label', btn.getAttribute('aria-label') || btn.querySelector('.k')?.textContent || 'Menu');
    el.innerHTML = menuItems(btn)
      .map(it => {
        if (it.sep) return '<hr>';
        if (it.label) return `<div class="lbl" role="presentation">${esc(it.label)}</div>`;
        const data = Object.entries(it.data || {})
          .map(([k, v]) => `data-${k}="${esc(v)}"`)
          .join(' ');
        const role = it.checked === undefined ? 'menuitem' : 'menuitemradio';
        const checked = it.checked === undefined ? '' : `aria-checked="${it.checked}"`;
        return `<button type="button" role="${role}" ${checked} data-act="${it.act}" ${data} ${it.disabled ? 'disabled' : ''} tabindex="-1">${
          it.dot ? `<span class="dot bus-${it.dot}" aria-hidden="true"></span>` : ''
        }${esc(it.text)}</button>`;
      })
      .join('');
    layer.appendChild(el);
    const rb = rw.getBoundingClientRect(), bb = btn.getBoundingClientRect();
    let left = btn.dataset.menu === 'main' ? bb.right - rb.left - el.offsetWidth : bb.left - rb.left;
    let top = bb.bottom - rb.top + 4;
    left = clamp(left, 6, rb.width - el.offsetWidth - 6);
    if (top + el.offsetHeight > rb.height - 6) top = Math.max(6, bb.top - rb.top - el.offsetHeight - 4);
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    btn.setAttribute('aria-expanded', 'true');
    menu = { btn, el };
    el.querySelector('[role^="menuitem"]:not(:disabled)')?.focus();
  }

  function closeMenu(refocus) {
    if (!menu) return;
    menu.el.remove();
    if (menu.btn.isConnected) {
      menu.btn.setAttribute('aria-expanded', 'false');
      if (refocus) menu.btn.focus();
    }
    menu = null;
  }

  function openDialog({ title, body, ok, onOk, after = null }) {
    closeMenu(false);
    const scrim = document.createElement('div');
    scrim.className = 'rw-scrim';
    scrim.innerHTML = `<div class="rw-dialog" role="dialog" aria-modal="true" aria-labelledby="rw-dlg-title"><h3 id="rw-dlg-title">${esc(title)}</h3>${body}
      <footer><button type="button" class="rw-btn" data-act="dialog-cancel">Cancel</button><button type="button" class="rw-btn primary" data-act="dialog-ok">${esc(ok)}</button></footer></div>`;
    layer.appendChild(scrim);
    dialog = { scrim, onOk, opener: document.activeElement, after };
    $(scrim, '[data-act="dialog-ok"]').focus();
  }

  function closeDialog(run) {
    if (!dialog) return;
    const d = dialog;
    dialog = null;
    d.scrim.remove();
    if (run) d.onOk();
    const back = run && d.after ? $(rw, d.after) : d.opener;
    if (back && back.isConnected && !back.closest('[hidden]')) back.focus();
    else d.opener?.closest('[role="tabpanel"]')?.focus();
  }

  let toastTimer = 0;
  function toast(msg) {
    clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2200);
  }

  // ---------- events ----------

  const appOf = el => S.apps.find(a => a.id === el.closest('[data-app]').dataset.app);

  function onClick(e) {
    const t = e.target.closest('[data-act]');
    if (!t || !mount.contains(t) || t.disabled) return;
    const act = t.dataset.act;
    const strip = t.closest('.mx-strip');
    const b = strip ? S.mix.buses[strip.dataset.bus] : null;
    if (menu && act !== 'menu') closeMenu(menu.el.contains(t));
    switch (act) {
      case 'reset':
        stopTween();
        stopCheck();
        clearTimeout(obsTimer);
        menu = null;
        dialog = null;
        dragId = null;
        ducked = false;
        S = initialState();
        render();
        sync();
        toast('Demo reset');
        return;
      case 'tab':
      case 'goto':
        S.page = t.dataset.page;
        sync();
        if (act === 'goto') $(rw, `#rw-tab-${S.page}`).focus();
        return;
      case 'collapse':
        S.collapsed = !S.collapsed;
        return sync();
      case 'menu':
        return openMenu(t);
      case 'mic-toggle':
        S.mix.buses.mic.muted = !S.mix.buses.mic.muted;
        return changed();
      case 'master-mute': {
        const m = S.mix.masters[t.closest('[data-master]').dataset.master];
        m.muted = !m.muted;
        return changed();
      }
      case 'mute':
        b.muted = !b.muted;
        return changed();
      case 'solo':
        b.solo = !b.solo;
        return sync();
      case 'link':
        b.linked = !b.linked;
        return changed();
      case 'dest':
        b.dest = t.dataset.dest;
        return changed();
      case 'fx':
        S.voice.on = !S.voice.on;
        return sync();
      case 'sidetone':
        S.voice.sidetone = !S.voice.sidetone;
        return sync();
      case 'chat-mute':
        b.chatMuted = !b.chatMuted;
        return changed();
      case 'move-app':
        return moveApp(t.dataset.app, t.dataset.to, true);
      case 'load-scene':
        return requestLoad(t.dataset.scene);
      case 'save-scene':
        return saveScene();
      case 'scene-pick':
        S.picked = t.dataset.scene;
        return sync();
      case 'scene-load':
        return requestLoad(S.picked);
      case 'scene-default':
        S.def = S.picked;
        toast(`“${S.def}” loads when Rostrum starts`);
        return sync();
      case 'remove-rule': {
        const a = appOf(t);
        a.always = false;
        a.how = a.bus === a.home ? 'auto' : 'manual';
        return sync();
      }
      case 'sound':
        S.voice.sound = t.dataset.sound;
        return sync();
      case 'check-mic':
        return S.check.phase === 'idle' ? startCheck() : stopCheck();
      case 'obs-setup':
        return openDialog({
          title: 'Set Up OBS',
          body: `<p>OBS is closed. Rostrum will back up its scene collection, then change:</p>
            <ul><li>Add Rostrum Stream Mix to every scene, on track 1</li><li>Add Rostrum VOD Mix to every scene, on track 2</li>
            <li>Use Rostrum Mic for Mic/Aux, on tracks 1 and 2</li><li>Mute Desktop Audio, so nothing is captured twice</li></ul>
            <p class="sub">Nothing is deleted. Muted sources stay in OBS, and Undo OBS Changes puts everything back.</p>`,
          ok: 'Apply',
          after: '[data-act="obs-undo"]',
          onOk: () => {
            S.obs.ready = true;
            toast('OBS is set up (sample)');
            sync();
          },
        });
      case 'obs-undo':
        S.obs.ready = false;
        S.obs.tracks = { 3: 'keep', 4: 'keep', 5: 'keep', 6: 'keep' };
        S.obs.applied = { ...S.obs.tracks };
        toast('OBS changes undone');
        return sync();
      case 'obs-check':
        S.obs.checking = true;
        sync();
        clearTimeout(obsTimer);
        obsTimer = setTimeout(() => {
          S.obs.checking = false;
          sync();
          toast(S.obs.ready ? 'Ready: OBS records through Rostrum' : 'Still needs setup');
        }, 900);
        return;
      case 'tracks-review': {
        const lines = TRACKS.filter(n => S.obs.tracks[n] !== S.obs.applied[n]).map(n => {
          const v = S.obs.tracks[n];
          if (v === 'keep') return `<li>Track ${n}: keep your OBS assignments</li>`;
          if (v === 'unused') return `<li>Track ${n}: clear and disable the track</li>`;
          return `<li>Track ${n}: record Rostrum ${busName(v)} on its own, replacing the track’s sources</li>`;
        });
        return openDialog({
          title: 'Review Recording Changes',
          body: `<ul>${lines.join('')}</ul><p class="sub">Bus faders and mutes affect their recordings.</p>`,
          ok: 'Apply',
          onOk: () => {
            S.obs.applied = { ...S.obs.tracks };
            toast('Recording tracks updated (sample)');
            sync();
          },
        });
      }
      case 'tracks-undo':
        S.obs.tracks = { 3: 'keep', 4: 'keep', 5: 'keep', 6: 'keep' };
        S.obs.applied = { ...S.obs.tracks };
        return sync();
      case 'set-tab':
        S.set.tab = t.dataset.tab;
        return sync();
      case 'dialog-ok':
        return closeDialog(true);
      case 'dialog-cancel':
        return closeDialog(false);
    }
  }

  function onInput(e) {
    const el = e.target;
    const f = el.dataset.field;
    if (!f || el.type === 'checkbox' || el.type === 'radio' || el.tagName === 'SELECT') return;
    const v = +el.value;
    const strip = el.closest('.mx-strip');
    const b = strip ? S.mix.buses[strip.dataset.bus] : null;
    switch (f) {
      case 'hp':
      case 'st': {
        finishTween();
        const other = f === 'hp' ? 'st' : 'hp';
        if (b.linked) b[other] = clamp(b[other] + (v - b[f]), 0, 100);
        b[f] = v;
        return changed();
      }
      case 'gain':
        finishTween();
        b.gain = v;
        return changed();
      case 'chatVol':
        finishTween();
        b.chatVol = v;
        return changed();
      case 'bal':
        finishTween();
        b.bal = Math.abs(v) < 4 ? 0 : v;
        return changed();
      case 'master':
        finishTween();
        S.mix.masters[el.closest('[data-master]').dataset.master].level = v;
        return changed();
      case 'app-vol':
        appOf(el).vol = v;
        return syncApps();
      case 'search':
        S.search = el.value;
        return syncApps();
    }
  }

  function onChange(e) {
    const el = e.target;
    const f = el.dataset.field;
    if (!f) return;
    if (el.type === 'range' || el.type === 'search') return;
    const on = el.checked;
    if (f.startsWith('set-')) {
      const k = f.slice(4);
      if (k === 'fade') S.set.fade = +el.value;
      else if (k === 'crash') S.set.crash = el.value;
      else S.set[k] = on;
      if (k === 'autoSave' && on && S.dirty) saveScene();
      return sync();
    }
    switch (f) {
      case 'vod':
        S.mix.buses[el.closest('.mx-strip').dataset.bus].vod = on;
        return changed();
      case 'chat':
        S.mix.buses[el.closest('.mx-strip').dataset.bus].chat = on;
        return changed();
      case 'app-bus':
        return moveApp(appOf(el).id, el.value, false);
      case 'app-always': {
        const a = appOf(el);
        a.always = on;
        a.how = on ? 'rule' : a.bus === a.home ? 'auto' : 'manual';
        if (on) toast(`Rule saved: ${a.name} → ${busName(a.bus)}`);
        return sync();
      }
      case 'auto-assign':
        S.autoAssign = on;
        return sync();
      case 'dev-hp':
        S.dev.hp = +el.value;
        return sync();
      case 'dev-mic':
        S.dev.mic = +el.value;
        return sync();
      case 'mono':
        S.dev.mono = on;
        return sync();
      case 'fallback':
        S.dev.fallback = on;
        return sync();
      case 'voice-on':
        S.voice.on = on;
        return sync();
      case 'sidetone':
        S.voice.sidetone = on;
        return sync();
      case 'scope':
        S.voice.scope = el.value;
        return sync();
      case 'track':
        S.obs.tracks[el.dataset.track] = el.value;
        return sync();
      case 'obs-map':
        S.obs.map[el.dataset.obs] = el.value;
        return sync();
    }
  }

  function onKey(e) {
    if (dialog) {
      if (e.key === 'Escape') {
        e.preventDefault();
        return closeDialog(false);
      }
      if (e.key === 'Tab') {
        const items = [...dialog.scrim.querySelectorAll('button')];
        const i = items.indexOf(document.activeElement);
        e.preventDefault();
        items[(i + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
      }
      return;
    }
    if (menu && menu.el.contains(e.target)) {
      const items = [...menu.el.querySelectorAll('[role^="menuitem"]:not(:disabled)')];
      const i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        items[e.key === 'Home' ? 0 : items.length - 1].focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu(true);
      } else if (e.key === 'Tab') {
        // Focus the button first, so the browser moves on from there instead of the top of the page.
        closeMenu(true);
      }
      return;
    }
    const tab = e.target.closest('[role="tab"]');
    if (tab && ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) {
      const list = [...tab.parentElement.querySelectorAll('[role="tab"]')];
      const i = list.indexOf(tab);
      const fwd = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? list.length - 1 : (i + (fwd ? 1 : -1) + list.length) % list.length;
      e.preventDefault();
      list[next].click();
      list[next].focus();
    }
  }

  // Drag an app chip onto another strip.
  let dragId = null;
  function onDragStart(e) {
    const chip = e.target.closest?.('.mx-chip');
    if (!chip) return;
    dragId = chip.dataset.app;
    chip.classList.add('is-dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', dragId);
  }
  function dropTarget(e) {
    const strip = e.target.closest?.('.mx-strip');
    return dragId && strip && strip.dataset.bus !== 'mic' ? strip : null;
  }
  function onDragOver(e) {
    const strip = dropTarget(e);
    for (const c of rw.querySelectorAll('.mx-chips.is-drop')) if (!strip || !strip.contains(c)) c.classList.remove('is-drop');
    if (!strip) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    $(strip, '[data-chips]').classList.add('is-drop');
  }
  function onDrop(e) {
    const strip = dropTarget(e);
    if (!strip) return;
    e.preventDefault();
    const id = dragId;
    onDragEnd();
    moveApp(id, strip.dataset.bus, false);
  }
  function onDragEnd() {
    dragId = null;
    for (const c of rw.querySelectorAll('.is-drop, .is-dragging')) c.classList.remove('is-drop', 'is-dragging');
  }

  function onWheel(e) {
    const el = e.target.closest?.('input[type="range"]');
    if (!el || !S.set.scroll || !rw.contains(el)) return;
    e.preventDefault();
    el.value = String(clamp(+el.value + (e.deltaY < 0 ? 2 : -2), +el.min, +el.max));
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }

  // ---------- start ----------

  mount.innerHTML = `<div class="demo-bar"><p class="demo-label">Interactive demo · Sample data</p>
      <button type="button" class="demo-reset" data-act="reset">${I.reset}Reset</button></div>
    <div data-host></div>
    <p class="demo-note">Not a screenshot: the window is live, so click around. Sample apps and simulated levels; it never uses your microphone or speakers.</p>`;
  host = mount.querySelector('[data-host]');
  render();
  defaultFlowSig = flowSig();
  sync();
  if (fallback) fallback.hidden = true;

  // "Try it" links elsewhere on the page open one of the demo's pages.
  for (const link of document.querySelectorAll('a[data-demo-page]')) {
    const page = link.dataset.demoPage;
    if (!PAGES.some(p => p.id === page)) continue;
    link.hidden = false;
    link.addEventListener('click', e => {
      e.preventDefault();
      closeMenu(false);
      closeDialog(false);
      S.page = page;
      sync();
      mount.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      const tab = $(rw, `#rw-tab-${page}`);
      const strip = tab.parentElement;
      strip.scrollLeft += tab.getBoundingClientRect().left - strip.getBoundingClientRect().left - 8;
      tab.focus({ preventScroll: true });
    });
  }

  mount.addEventListener('click', onClick);
  mount.addEventListener('input', onInput);
  mount.addEventListener('change', onChange);
  mount.addEventListener('keydown', onKey);
  mount.addEventListener('dragstart', onDragStart);
  mount.addEventListener('dragover', onDragOver);
  mount.addEventListener('drop', onDrop);
  mount.addEventListener('dragend', onDragEnd);
  mount.addEventListener('wheel', onWheel, { passive: false });
  mount.addEventListener('dblclick', e => {
    const row = e.target.closest('.sc-row');
    if (row) return requestLoad(row.dataset.scene);
    const bal = e.target.closest('[data-field="bal"]');
    if (bal) {
      finishTween();
      S.mix.buses[bal.closest('.mx-strip').dataset.bus].bal = 0;
      changed();
    }
  });
  document.addEventListener('pointerdown', e => {
    if (menu && !menu.el.contains(e.target) && !menu.btn.contains(e.target)) closeMenu(false);
  });
  document.addEventListener('visibilitychange', kick);
  motion.addEventListener('change', () => {
    reduced = motion.matches;
    sync();
    kick();
  });
  kick();
})();
