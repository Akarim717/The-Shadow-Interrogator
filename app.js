const app = document.querySelector('#app');
const announcer = document.querySelector('#announcer');
const SAVE_KEY = 'shadow_interrogator_v1';

const defaults = {
  route: 'welcome',
  resume_route: '',
  learner_name: '',
  initial_claim: '',
  first_socratic_question: '',
  socratic_response_1: '',
  remove_object_observation: '',
  remove_object_reasoning: '',
  material_prediction: '',
  material_reasoning_initial: '',
  material_observation_explanation: '',
  material_question: '',
  material_socratic_response: '',
  revised_claim_1: '',
  shadow_size_prediction: '',
  shadow_size_reasoning: '',
  shadow_experiment_explanation: '',
  shadow_question: '',
  shadow_socratic_responses: [],
  shadow_position: 52,
  nurul_choice: '',
  nurul_reasoning: '',
  nurul_question: '',
  nurul_followup: '',
  conditions_prediction: '',
  conditions_reasoning: '',
  conditions_explanation: '',
  final_question: '',
  final_questions_asked: [],
  final_interrogation_responses: [],
  final_shadow_explanation: '',
  final_size_explanation: '',
  reflection_1: '',
  reflection_2: '',
  reflection_3: '',
  thinking_mirror: '',
};

let state = loadState();
let drawerOpen = false;

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(SAVE_KEY));
    return stored ? { ...defaults, ...stored } : { ...defaults };
  } catch {
    return { ...defaults };
  }
}

function saveState() {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[char]);
}

function go(route, message = '') {
  state.route = route;
  saveState();
  drawerOpen = false;
  render();
  window.scrollTo(0, 0);
  window.requestAnimationFrame(() => window.scrollTo(0, 0));
  window.setTimeout(() => window.scrollTo(0, 0), 0);
  if (message) announce(message);
}

function announce(message) {
  announcer.textContent = '';
  window.setTimeout(() => { announcer.textContent = message; }, 40);
}

const phases = [
  ['Observe', ['case1']],
  ['Claim', ['case1-question']],
  ['Evidence', ['case1-experiment', 'case1-observation', 'case1-reason', 'case2-predict', 'case2-reveal', 'case2-explain', 'case2-question']],
  ['Revise', ['checkpoint', 'checkpoint-edit']],
  ['Challenge', ['case3-predict', 'case3-experiment', 'case3-explain', 'case3-question', 'nurul', 'nurul-followup', 'case4-predict', 'case4-reveal', 'case4-explain']],
  ['Explain', ['final-interrogation', 'final-explanation']],
  ['Reflect', ['mirror', 'reflection']],
  ['Discover', ['debrief', 'report']],
];

function phaseIndex() {
  const found = phases.findIndex(([, routes]) => routes.includes(state.route));
  return Math.max(0, found);
}

function progressMarkup() {
  const current = phaseIndex();
  return `<div class="reasoning-track" aria-label="Investigation progress">
    ${phases.map(([label], index) => `<span class="${index < current ? 'done' : ''} ${index === current ? 'active' : ''}"><i>${index < current ? '✓' : index + 1}</i><b>${label}</b></span>`).join('')}
  </div>`;
}

function shell(content, options = {}) {
  const { caseNo = '', title = '', kicker = '' } = options;
  return `<div class="app-shell">
    <header class="topbar">
      <button class="brand" type="button" data-action="home" aria-label="Return to opening">
        <span class="brand-mark" aria-hidden="true"></span>
        <span>SHADOW <em>INTERROGATOR</em></span>
      </button>
      <button class="thinking-button" type="button" data-action="thinking" aria-expanded="${drawerOpen}">
        <span aria-hidden="true">◫</span> My thinking <b>${thinkingCount()}</b>
      </button>
    </header>
    ${progressMarkup()}
    <main id="main" class="workspace">
      ${caseNo || title ? `<div class="case-heading"><p>${escapeHtml(caseNo)}</p><div><span>${escapeHtml(kicker)}</span><h1>${escapeHtml(title)}</h1></div></div>` : ''}
      ${content}
    </main>
    ${drawerOpen ? thinkingDrawer() : ''}
  </div>`;
}

function thinkingCount() {
  return thinkingEntries().length;
}

function thinkingEntries() {
  const entries = [
    ['My first explanation', state.initial_claim],
    ['My answer to the first question', state.socratic_response_1],
    ['When the dinosaur was removed', state.remove_object_observation],
    ['What the dinosaur does to light', state.remove_object_reasoning],
    ['My material prediction', state.material_prediction && `${state.material_prediction} — ${state.material_reasoning_initial}`],
    ['What the materials showed', state.material_observation_explanation],
    ['My revised explanation', state.revised_claim_1],
    ['My shadow-size prediction', state.shadow_size_prediction && `${state.shadow_size_prediction} — ${state.shadow_size_reasoning}`],
    ['Why the shadow changed size', state.shadow_experiment_explanation],
    ['My response to Nurul', state.nurul_choice && `${state.nurul_choice} — ${state.nurul_reasoning}`],
    ['Conditions for a shadow', state.conditions_explanation],
    ['My final shadow explanation', state.final_shadow_explanation],
    ['How shadow size changes', state.final_size_explanation],
  ];
  return entries.filter(([, value]) => value && String(value).trim());
}

function thinkingDrawer() {
  const entries = thinkingEntries();
  return `<div class="drawer-layer" role="dialog" aria-modal="true" aria-labelledby="thinking-title">
    <button class="drawer-backdrop" type="button" data-action="close-drawer" aria-label="Close My thinking"></button>
    <aside class="thinking-drawer">
      <button class="drawer-close" type="button" data-action="close-drawer" aria-label="Close My thinking">Close <span>×</span></button>
      <p class="instrument-label">Live evidence record</p>
      <h2 id="thinking-title">My thinking</h2>
      <p class="drawer-intro">Every idea you submit stays here. Your earlier thinking is never overwritten.</p>
      ${entries.length ? `<div class="thinking-list">${entries.map(([label, value], index) => `<article><span>${String(index + 1).padStart(2, '0')}</span><div><h3>${escapeHtml(label)}</h3><p>${escapeHtml(value)}</p></div></article>`).join('')}</div>` : '<p class="empty">Your evidence record will appear as you investigate.</p>'}
    </aside>
  </div>`;
}

function toyMarkup(kind = 'dino', shadow = false) {
  return `<div class="toy toy-${kind} ${shadow ? 'toy-shadow' : ''}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>`;
}

function lightLab({ kind = 'dino', removed = false, movable = false, position = 52, caption = 'Torch → object → screen' } = {}) {
  const scale = (1.95 - Number(position) * 0.009).toFixed(2);
  const objectX = (31 + Number(position) * 0.28).toFixed(1);
  return `<figure class="light-lab ${removed ? 'object-removed' : ''} ${movable ? 'movable-lab' : ''}" style="--object-x:${objectX}%; --shadow-scale:${scale}">
    <div class="lab-grid" aria-hidden="true"></div>
    <div class="torch" aria-hidden="true"><span></span></div>
    <div class="beam" aria-hidden="true"></div>
    <div class="specimen">${toyMarkup(kind)}<span>${kind === 'dino' ? 'TOY DINOSAUR' : 'TOY RABBIT'}</span></div>
    <div class="screen"><div class="screen-grid"></div>${toyMarkup(kind, true)}<span>PROJECTION SCREEN</span></div>
    <figcaption><span class="live-dot"></span>${escapeHtml(caption)}</figcaption>
  </figure>`;
}

function interrogator(question, hint = 'Answer in your own words. There is no score.') {
  return `<section class="interrogator-card"><div class="interrogator-id"><span>?</span><div><b>THE INTERROGATOR ASKS</b><small>One question at a time</small></div></div><blockquote>${escapeHtml(question)}</blockquote><p>${escapeHtml(hint)}</p></section>`;
}

function textArea(name, placeholder = 'Write what you think…', value = '') {
  return `<label class="response-field"><span>My thinking</span><textarea name="${name}" rows="4" minlength="3" required placeholder="${escapeHtml(placeholder)}">${escapeHtml(value)}</textarea><small>Your words are saved as evidence of your thinking.</small></label>`;
}

function actionRow(label = 'Submit my thinking', back = '') {
  return `<div class="actions">${back ? `<button class="button ghost" type="button" data-go="${back}">Back</button>` : ''}<button class="button primary" type="submit">${escapeHtml(label)} <span aria-hidden="true">→</span></button></div>`;
}

function openingGraphic() {
  return `<figure class="opening-observation" aria-label="A torch shines past a toy dinosaur and casts its shadow onto a circular white screen">
    <div class="observation-grid" aria-hidden="true"></div>
    <header class="observation-header">
      <span><i></i> Live observation · 00</span>
      <b>Shadow detected</b>
    </header>
    <div class="opening-beam" aria-hidden="true"></div>
    <div class="opening-ray ray-upper" aria-hidden="true"></div>
    <div class="opening-ray ray-lower" aria-hidden="true"></div>
    <div class="opening-torch" aria-hidden="true"><i></i><span></span></div>
    <div class="opening-specimen">
      ${toyMarkup('dino')}
      <span>Object / 01</span>
      <i aria-hidden="true"></i>
    </div>
    <div class="opening-target" aria-hidden="true">
      <div class="target-grid"></div>
      <div class="target-ring"></div>
      ${toyMarkup('dino', true)}
      <div class="target-sweep"></div>
      <span>Projection surface</span>
    </div>
    <div class="opening-rail" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
    <div class="opening-reading reading-light"><span>Light source</span><b>ON</b></div>
    <div class="opening-reading reading-object"><span>Object</span><b>Present</b></div>
    <figcaption><span>Evidence captured</span><b>Why is the area behind the object darker?</b><i>?</i></figcaption>
  </figure>`;
}

function welcome() {
  const canResume = state.learner_name && state.resume_route;
  return `<main id="main" class="opening">
    <div class="opening-visual">
      ${openingGraphic()}
    </div>
    <section class="opening-copy">
      <p class="instrument-label"><span class="live-dot"></span> Standard 4 science · Light laboratory</p>
      <h1>The Shadow<br><em>Interrogator</em></h1>
      <p class="opening-question">Can your explanation survive the questions?</p>
      <p>A shadow has appeared. You must explain why—but every idea you give will be questioned.</p>
      ${canResume ? `<div class="resume-card"><span>Investigation in progress</span><b>${escapeHtml(state.learner_name)}</b><button class="button primary" type="button" data-action="resume">Continue investigation <span>→</span></button></div>` : `<form data-form="welcome" class="name-form"><label><span>Scientist's first name</span><div><input name="learner_name" autocomplete="given-name" maxlength="30" required placeholder="Enter your name" /><button class="button primary" type="submit">Start investigation <span>→</span></button></div></label><small>No login. Progress stays on this device.</small></form>`}
      <button class="text-button" type="button" data-action="new-investigation">${canResume ? 'Begin a new investigation' : 'How this investigation works'}</button>
    </section>
    <footer><span>Observe</span><i></i><span>Question</span><i></i><span>Revise</span></footer>
  </main>`;
}

function case1() {
  return shell(`<div class="split-layout"><div>${lightLab()}</div><form class="question-column" data-form="case1">${interrogator('What do you think caused the shadow?')} ${textArea('initial_claim', 'I think the shadow appeared because…', state.initial_claim)} ${actionRow('Save my first claim')}</form></div>`, { caseNo: 'Case 01 / 04', kicker: 'Observe before you explain', title: 'The mysterious shadow' });
}

function case1Question() {
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Your first claim</span><p>“${escapeHtml(state.initial_claim)}”</p></div><form data-form="case1-question">${interrogator(state.first_socratic_question)}${textArea('socratic_response_1')}${actionRow('Submit my answer')}</form></div>`, { caseNo: 'Interrogation 01', kicker: 'Your claim is under examination', title: 'Why?' });
}

function case1Experiment() {
  return shell(`<div class="experiment-layout"><div id="experiment-one">${lightLab()}</div><section class="control-console"><p class="instrument-label">Experiment control 01</p><h2>Test the object's role</h2><p>Change one thing. Watch the screen carefully.</p><button class="button experiment-button" type="button" data-action="remove-dinosaur"><span class="control-icon">−</span> Remove the dinosaur</button><p class="microcopy">The light and screen will stay in the same positions.</p></section></div>`, { caseNo: 'Experiment 01', kicker: 'Change one variable', title: 'Remove the object' });
}

function case1Observation() {
  return shell(`<div class="split-layout"><div>${lightLab({ removed: true, caption: 'Observation · The shadow disappeared' })}<div class="observation-tag"><span>Observed change</span><b>No object. No shadow.</b></div></div><form class="question-column" data-form="case1-observation">${interrogator('What does this observation tell you about the dinosaur?')}${textArea('remove_object_observation')}${actionRow('Record this observation')}</form></div>`, { caseNo: 'Evidence 01', kicker: 'The object was removed', title: 'What changed?' });
}

function case1Reason() {
  return shell(`<div class="focused-question"><div class="evidence-chip"><span>Evidence</span>The shadow disappeared when the dinosaur was removed.</div><form data-form="case1-reason">${interrogator('Does the dinosaur create darkness, or does it change what happens to the light?')}${textArea('remove_object_reasoning', 'I think the dinosaur…')}${actionRow('Continue to Case 2')}</form></div>`, { caseNo: 'Interrogation 02', kicker: 'Use the evidence', title: 'Object or light?' });
}

function materialCards(selectable = true) {
  const materials = [
    ['cardboard', 'A', 'Cardboard', 'solid'],
    ['clear plastic', 'B', 'Clear plastic', 'clear'],
    ['frosted plastic', 'C', 'Frosted plastic', 'frosted'],
  ];
  return `<div class="materials ${selectable ? 'selectable' : 'revealed'}">${materials.map(([value, letter, label, type]) => `<label class="material-card ${state.material_prediction === value ? 'selected' : ''}">${selectable ? `<input type="radio" name="material_prediction" value="${value}" ${state.material_prediction === value ? 'checked' : ''} required />` : ''}<span class="material-letter">${letter}</span><div class="material-sample ${type}"><i></i></div><h3>${label}</h3>${!selectable ? `<div class="result-line ${type}"><b>${type === 'solid' ? 'Dark shadow' : type === 'clear' ? 'Almost no shadow' : 'Faint shadow'}</b><span>${type === 'solid' ? 'Very little light passes' : type === 'clear' ? 'Most light passes' : 'Some light passes'}</span></div>` : '<small>Select to predict</small>'}</label>`).join('')}</div>`;
}

function case2Predict() {
  return shell(`<form data-form="case2-predict"><div class="full-question">${interrogator('Which material will produce the darkest shadow?', 'Choose one, then explain your prediction.')}</div>${materialCards(true)}${textArea('material_reasoning_initial', 'I chose this because…', state.material_reasoning_initial)}${actionRow('Lock my prediction')}</form>`, { caseNo: 'Case 02 / 04', kicker: 'Predict before the test', title: 'Three materials' });
}

function case2Reveal() {
  return shell(`<div class="prediction-banner"><span>Your prediction</span><b>${escapeHtml(state.material_prediction)}</b><p>${escapeHtml(state.material_reasoning_initial)}</p></div>${materialCards(false)}<div class="actions centred"><button class="button primary" type="button" data-go="case2-explain">Question the results <span>→</span></button></div>`, { caseNo: 'Experiment 02', kicker: 'Same torch · same screen', title: 'Three different results' });
}

function case2Explain() {
  return shell(`<div class="focused-question"><div class="result-key"><span><i class="dark"></i>Cardboard</span><span><i class="weak"></i>Clear</span><span><i class="faint"></i>Frosted</span></div><form data-form="case2-explain">${interrogator('Why did the three materials produce different results?')}${textArea('material_observation_explanation')}${actionRow('Submit my explanation')}</form></div>`, { caseNo: 'Interrogation 03', kicker: 'Compare the evidence', title: 'What was different?' });
}

function case2Question() {
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Your material explanation</span><p>“${escapeHtml(state.material_observation_explanation)}”</p></div><form data-form="case2-question">${interrogator(state.material_question)}${textArea('material_socratic_response')}${actionRow('Review my first idea')}</form></div>`, { caseNo: 'Socratic challenge', kicker: 'Test the explanation', title: 'Would it still work?' });
}

function checkpoint() {
  return shell(`<div class="checkpoint"><div class="checkpoint-number">01</div><div><p class="instrument-label">Thinking checkpoint</p><h2>Your first explanation</h2><blockquote>“${escapeHtml(state.initial_claim)}”</blockquote><p>Would you keep this explanation or change it after the evidence?</p><div class="choice-actions"><button class="button ghost" type="button" data-action="keep-claim">Keep it</button><button class="button primary" type="button" data-go="checkpoint-edit">Change it <span>→</span></button></div><small>Changing your mind after seeing evidence is scientific thinking.</small></div></div>`, { caseNo: 'Thinking checkpoint', kicker: 'Original ideas stay visible', title: 'Keep or revise?' });
}

function checkpointEdit() {
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Original explanation — preserved</span><p>“${escapeHtml(state.initial_claim)}”</p></div><form data-form="checkpoint-edit">${interrogator('How would you explain it now?')}${textArea('revised_claim_1', 'My revised explanation is…', state.revised_claim_1)}${actionRow('Save as a new explanation')}</form></div>`, { caseNo: 'Revision 01', kicker: 'Use what the evidence showed', title: 'Change the claim' });
}

function optionCards(name, options, selected = '') {
  return `<div class="option-grid">${options.map(([value, label, note]) => `<label class="option-card ${selected === value ? 'selected' : ''}"><input type="radio" name="${name}" value="${value}" ${selected === value ? 'checked' : ''} required /><span class="radio-mark"></span><b>${label}</b>${note ? `<small>${note}</small>` : ''}</label>`).join('')}</div>`;
}

function case3Predict() {
  return shell(`<form data-form="case3-predict"><div class="split-layout"><div>${lightLab({ kind: 'rabbit', position: 78, caption: 'Start position · Rabbit near screen' })}</div><div class="question-column">${interrogator('What will happen to the shadow if the rabbit moves closer to the torch?', 'Make a prediction before moving it.')}${optionCards('shadow_size_prediction', [['larger', 'Larger'], ['smaller', 'Smaller'], ['same size', 'Same size'], ['not sure', 'Not sure']], state.shadow_size_prediction)}${textArea('shadow_size_reasoning', 'I predict this because…', state.shadow_size_reasoning)}${actionRow('Lock my prediction')}</div></div></form>`, { caseNo: 'Case 03 / 04', kicker: 'Position changes · object stays the same', title: 'The giant shadow' });
}

function case3Experiment() {
  return shell(`<div class="experiment-layout vertical"><div id="rabbit-lab">${lightLab({ kind: 'rabbit', movable: true, position: state.shadow_position, caption: 'Live position test · Move the rabbit' })}</div><section class="control-console range-console"><p class="instrument-label">Distance control</p><h2>Move one object</h2><label class="range-label"><span>Near torch</span><input id="rabbit-range" type="range" min="0" max="100" value="${state.shadow_position}" aria-label="Rabbit position between torch and screen" /><span>Near screen</span></label><div class="live-reading"><span>Shadow reading</span><b id="shadow-reading">${state.shadow_position < 35 ? 'Large' : state.shadow_position > 70 ? 'Small' : 'Medium'}</b></div><button class="button primary" type="button" data-action="finish-rabbit">Record what happened <span>→</span></button></section></div>`, { caseNo: 'Experiment 03', kicker: 'Drag the control and watch the screen', title: 'Move the rabbit' });
}

function case3Explain() {
  return shell(`<div class="focused-question"><div class="evidence-chip"><span>Observation</span>The rabbit stayed the same size. Its shadow grew as it moved towards the torch.</div><form data-form="case3-explain">${interrogator('The rabbit did not become bigger. Why did its shadow become bigger?')}${textArea('shadow_experiment_explanation')}${actionRow('Submit my explanation')}</form></div>`, { caseNo: 'Interrogation 04', kicker: 'Explain the surprising result', title: 'Same rabbit. Bigger shadow.' });
}

function case3Question() {
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Your explanation</span><p>“${escapeHtml(state.shadow_experiment_explanation)}”</p></div><form data-form="case3-question">${interrogator(state.shadow_question)}${textArea('shadow_socratic_response')}${actionRow('Meet Nurul')}</form></div>`, { caseNo: 'Socratic ladder', kicker: 'Trace what the light is doing', title: 'Follow the light' });
}

function nurul() {
  return shell(`<form data-form="nurul"><div class="counterexample"><div class="nurul-card"><span class="avatar">N</span><div><b>NURUL'S IDEA</b><blockquote>“The size of a shadow depends only on the size of the object.”</blockquote></div></div><div>${interrogator('Do you agree with Nurul?', 'Choose, then use evidence from the rabbit experiment.')}${optionCards('nurul_choice', [['yes', 'Yes'], ['no', 'No'], ['not sure', 'Not sure']], state.nurul_choice)}${textArea('nurul_reasoning', 'My evidence is…', state.nurul_reasoning)}${actionRow('Answer Nurul')}</div></div></form>`, { caseNo: 'Counterexample 01', kicker: 'Another scientist has a claim', title: 'Test Nurul’s idea' });
}

function nurulFollowup() {
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Your response to Nurul</span><p>${escapeHtml(state.nurul_choice)} — “${escapeHtml(state.nurul_reasoning)}”</p></div><form data-form="nurul-followup">${interrogator(state.nurul_question)}${textArea('nurul_followup')}${actionRow('Continue to Case 4')}</form></div>`, { caseNo: 'Counterexample 01', kicker: 'Make the evidence clear', title: 'Defend your answer' });
}

function setupCards(selectable = true) {
  const setups = [
    ['A', 'Torch on', 'Object present', 'Clear shadow'],
    ['B', 'Torch off', 'Object present', 'No clear shadow'],
    ['C', 'Torch on', 'No object', 'No clear shadow'],
  ];
  return `<div class="setup-grid">${setups.map(([id, light, object, result]) => `<label class="setup-card ${state.conditions_prediction === id ? 'selected' : ''}">${selectable ? `<input type="radio" name="conditions_prediction" value="${id}" ${state.conditions_prediction === id ? 'checked' : ''} required />` : ''}<span class="setup-id">${id}</span><div class="mini-lab ${id === 'B' ? 'light-off' : ''} ${id === 'C' ? 'no-object' : ''}"><i class="mini-torch"></i><i class="mini-beam"></i><i class="mini-object"></i><i class="mini-screen"></i><i class="mini-shadow"></i></div><h3>${light} + ${object.toLowerCase()}</h3>${selectable ? '<small>Select this setup</small>' : `<b class="setup-result">${result}</b>`}</label>`).join('')}</div>`;
}

function case4Predict() {
  return shell(`<form data-form="case4-predict"><div class="full-question">${interrogator('Which setup will produce a clear shadow?', 'Choose one setup, then explain your reason.')}</div>${setupCards(true)}${textArea('conditions_reasoning', 'I chose this setup because…', state.conditions_reasoning)}${actionRow('Reveal the test')}</form>`, { caseNo: 'Case 04 / 04', kicker: 'Test the necessary conditions', title: 'A shadow without light?' });
}

function case4Reveal() {
  return shell(`${setupCards(false)}<div class="evidence-summary"><span>Result</span><p>Only setup A produced a clear shadow.</p><button class="button primary" type="button" data-go="case4-explain">Question the result <span>→</span></button></div>`, { caseNo: 'Experiment 04', kicker: 'One setup worked', title: 'What was necessary?' });
}

function case4Explain() {
  return shell(`<div class="focused-question"><div class="evidence-chip"><span>Compare</span>A had light and an object. B had no light. C had no object.</div><form data-form="case4-explain">${interrogator('What two conditions seem necessary for a shadow to appear?')}${textArea('conditions_explanation')}${actionRow('Begin final interrogation')}</form></div>`, { caseNo: 'Interrogation 05', kicker: 'Use all three setups', title: 'Name the conditions' });
}

function finalInterrogation() {
  const latest = state.revised_claim_1 || state.initial_claim;
  return shell(`<div class="focused-question"><div class="claim-strip"><span>Your latest explanation</span><p>“${escapeHtml(latest)}”</p></div><div class="question-counter">Final question ${state.final_interrogation_responses.length + 1} · maximum 3</div><form data-form="final-interrogation">${interrogator(state.final_question)}${textArea('final_interrogation_response')}${actionRow('Submit my reasoning')}</form></div>`, { caseNo: 'Final interrogation', kicker: 'Bring the evidence together', title: 'Can the claim survive?' });
}

function finalExplanation() {
  return shell(`<form class="final-form" data-form="final-explanation"><div class="final-prompt"><p class="instrument-label">Imagine a friend asks</p><h2>“How is a shadow formed?”</h2>${textArea('final_shadow_explanation', 'Explain it in your own words…', state.final_shadow_explanation)}</div><div class="final-prompt"><p class="instrument-label">Then your friend asks</p><h2>“How can we make a shadow larger or smaller?”</h2>${textArea('final_size_explanation', 'Explain what could be moved…', state.final_size_explanation)}</div>${actionRow('Complete my explanation')}</form>`, { caseNo: 'Final explanation', kicker: 'No clues from the interrogator now', title: 'Explain it yourself' });
}

function mirror() {
  return shell(`<div class="mirror"><p class="instrument-label">Thinking mirror</p><h2>Look at the change</h2><div class="mirror-grid"><article><span>At the beginning</span><blockquote>“${escapeHtml(state.initial_claim)}”</blockquote></article><div class="mirror-arrow" aria-hidden="true">→</div><article><span>After the investigation</span><blockquote>“${escapeHtml(state.final_shadow_explanation)}”</blockquote></article></div><div class="mirror-note"><span>Evidence of change</span><p>${escapeHtml(state.thinking_mirror)}</p></div><div class="actions centred"><button class="button primary" type="button" data-go="reflection">Reflect on the journey <span>→</span></button></div></div>`, { caseNo: 'Thinking mirror', kicker: 'First idea beside final idea', title: 'Your reasoning changed' });
}

function reflection() {
  return shell(`<form class="reflection-form" data-form="reflection"><div class="reflection-intro"><p class="instrument-label">Metacognition</p><h2>Think about your thinking</h2><p>There are no model answers here. Notice what made your explanation move.</p></div><div class="reflection-fields">${textArea('reflection_1', 'Which question made you think hardest?', state.reflection_1).replace('My thinking', 'Which question made you think hardest?')}${textArea('reflection_2', 'Which observation changed or strengthened your explanation?', state.reflection_2).replace('My thinking', 'Which observation changed your thinking?')}${textArea('reflection_3', 'Why is changing an explanation useful in science?', state.reflection_3).replace('My thinking', 'Why can changing an explanation be useful?')}</div>${actionRow('Open the concept debrief')}</form>`, { caseNo: 'Reflection', kicker: 'Notice how you reasoned', title: 'What moved your thinking?' });
}

function diagramMarkup() {
  return `<div class="concept-diagrams"><article><span>How a shadow forms</span><div class="line-diagram"><b class="source">Light source</b><i></i><b class="object">Object</b><i></i><b class="shadow">Shadow</b></div></article><article><span>Change the distance</span><div class="distance-diagram"><div><b>Object near screen</b><i class="small-shadow"></i><em>smaller shadow</em></div><div><b>Object nearer light</b><i class="large-shadow"></i><em>larger shadow</em></div></div></article></div>`;
}

function debrief() {
  return shell(`<div class="debrief"><div class="debrief-lead"><p class="instrument-label">Concept debrief · unlocked</p><h2>What have we discovered?</h2><p>Light travels from a source. When an object blocks some light, a darker area can form behind it. We call this a <strong>shadow</strong>.</p><p>Some materials allow more light through than others. Shadow size can also change when the positions of the light source, object and screen change.</p></div>${diagramMarkup()}<div class="actions centred"><button class="button primary" type="button" data-go="report">View my investigation report <span>→</span></button></div></div>`, { caseNo: 'Concept debrief', kicker: 'The formal science comes last', title: 'Evidence first. Explanation now.' });
}

function reportItem(number, label, value) {
  if (!value) return '';
  return `<article class="report-item"><span>${number}</span><div><h3>${escapeHtml(label)}</h3><p>${escapeHtml(value)}</p></div></article>`;
}

function report() {
  return shell(`<div class="report"><header class="report-cover"><p class="instrument-label">Completed investigation · ${new Date().toLocaleDateString('en-MY', { day: 'numeric', month: 'long', year: 'numeric' })}</p><h2>My Shadow<br>Investigation</h2><p>Evidence record for <strong>${escapeHtml(state.learner_name)}</strong></p></header><section class="report-change"><span>Most important evidence</span><div><article><b>First</b><p>“${escapeHtml(state.initial_claim)}”</p></article><i>→</i><article><b>Final</b><p>“${escapeHtml(state.final_shadow_explanation)}”</p></article></div><blockquote>${escapeHtml(state.thinking_mirror)}</blockquote></section><section class="report-list">${[
    ['01', 'The first question I was asked', state.first_socratic_question],
    ['02', 'When the object was removed', state.remove_object_observation],
    ['03', 'My material prediction', `${state.material_prediction} — ${state.material_reasoning_initial}`],
    ['04', 'What the materials showed', state.material_observation_explanation],
    ['05', 'My revised explanation', state.revised_claim_1 || 'I kept my first explanation.'],
    ['06', 'My shadow-size prediction', `${state.shadow_size_prediction} — ${state.shadow_size_reasoning}`],
    ['07', 'Why the shadow changed size', state.shadow_experiment_explanation],
    ['08', 'My response to Nurul', `${state.nurul_choice} — ${state.nurul_reasoning}`],
    ['09', 'Conditions for a shadow', state.conditions_explanation],
    ['10', 'How shadow size changes', state.final_size_explanation],
    ['11', 'The question that made me think hardest', state.reflection_1],
    ['12', 'The observation that changed my thinking', state.reflection_2],
  ].map((item) => reportItem(...item)).join('')}</section><footer class="report-actions"><button class="button ghost" type="button" data-action="print">Print report</button><button class="button primary" type="button" data-action="new-investigation">Start a new investigation</button></footer></div>`, { caseNo: 'Investigation complete', kicker: 'A record of changing ideas', title: state.learner_name });
}

function getFirstQuestion(answer) {
  const text = answer.toLowerCase();
  if (/block|stop|cannot pass|can't pass/.test(text)) return 'What makes you think the light is being blocked?';
  if (/dark|darker|behind/.test(text)) return 'Why do you think that part becomes darker?';
  if (/dinosaur|object|toy|make|made|cause/.test(text)) return 'What is the light doing before it reaches the dinosaur?';
  return 'What do you think would happen if we removed the dinosaur?';
}

function getMaterialQuestion(answer) {
  const text = answer.toLowerCase();
  if (/colou?r|dark cardboard|black|brown/.test(text)) return 'If the cardboard were white, would its shadow disappear?';
  if (/pass|through|block|let.*light/.test(text)) return 'What evidence from the experiment supports that idea?';
  return 'How might the amount of light passing through a material affect its shadow?';
}

function getShadowQuestion(answer) {
  const text = answer.toLowerCase();
  if (/spread|wider|more light/.test(text)) return 'How could blocking a wider part of the light change the shadow on the screen?';
  if (/block|cover|stop/.test(text)) return 'Does the torchlight stay narrow, or spread outward as it travels?';
  if (/closer|near|distance|position/.test(text)) return 'When the rabbit moves closer to the torch, how much of the spreading light might it block?';
  return 'Where is the light coming from?';
}

function getNurulQuestion(choice) {
  if (choice === 'no') return 'What evidence from the rabbit experiment could you show Nurul?';
  if (choice === 'yes') return 'Did the rabbit itself change size when we moved it?';
  return 'What happened when the same rabbit was placed in two different positions?';
}

const finalQuestions = [
  'Why does the area behind the object look darker?',
  'What happens to some of the light when it reaches the object?',
  'How can a shadow change size if the object stays the same?',
];

function explanationIsReady() {
  const text = [state.revised_claim_1, state.conditions_explanation, state.shadow_experiment_explanation, ...state.final_interrogation_responses].join(' ').toLowerCase();
  const formation = /block|stop|cannot pass|can't pass/.test(text) && /light/.test(text);
  const size = /closer|near|distance|position|spread|far/.test(text) && /shadow/.test(text);
  return formation && size && state.final_interrogation_responses.length >= 1;
}

function nextFinalQuestion() {
  return finalQuestions.find((question) => !state.final_questions_asked.includes(question)) || '';
}

function buildThinkingMirror() {
  const initial = state.initial_claim.toLowerCase();
  const final = state.final_shadow_explanation.toLowerCase();
  const parts = [];
  if (!/light/.test(initial) && /light/.test(final)) parts.push('Your first idea did not mention light, but your final explanation connected the shadow to what happens to light.');
  else parts.push('You returned to your first idea and explained it with evidence from the light experiments.');
  if (/block|stop|cannot pass|can't pass/.test(final)) parts.push('You used the idea of light being blocked in your final explanation.');
  if (/closer|near|distance|position|move/.test(state.final_size_explanation.toLowerCase())) parts.push('You also used position to explain why the same object can make different shadow sizes.');
  return parts.join(' ');
}

function render() {
  const routes = {
    welcome, case1, 'case1-question': case1Question, 'case1-experiment': case1Experiment,
    'case1-observation': case1Observation, 'case1-reason': case1Reason,
    'case2-predict': case2Predict, 'case2-reveal': case2Reveal, 'case2-explain': case2Explain,
    'case2-question': case2Question, checkpoint, 'checkpoint-edit': checkpointEdit,
    'case3-predict': case3Predict, 'case3-experiment': case3Experiment, 'case3-explain': case3Explain,
    'case3-question': case3Question, nurul, 'nurul-followup': nurulFollowup,
    'case4-predict': case4Predict, 'case4-reveal': case4Reveal, 'case4-explain': case4Explain,
    'final-interrogation': finalInterrogation, 'final-explanation': finalExplanation,
    mirror, reflection, debrief, report,
  };
  const view = routes[state.route] || welcome;
  app.innerHTML = view();
  document.title = state.route === 'welcome' ? 'The Shadow Interrogator' : `${state.learner_name || 'Investigation'} · The Shadow Interrogator`;
  if (drawerOpen) window.setTimeout(() => document.querySelector('.drawer-close')?.focus(), 0);
}

app.addEventListener('click', (event) => {
  const goButton = event.target.closest('[data-go]');
  if (goButton) return go(goButton.dataset.go);
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (!action) return;
  if (action === 'thinking') { drawerOpen = true; render(); }
  if (action === 'close-drawer') { drawerOpen = false; render(); document.querySelector('[data-action="thinking"]')?.focus(); }
  if (action === 'resume') go(state.resume_route || 'case1');
  if (action === 'home') { state.resume_route = state.route; state.route = 'welcome'; saveState(); render(); }
  if (action === 'new-investigation') {
    if (state.learner_name && !window.confirm('Start again? This will clear the thinking saved on this device.')) return;
    state = { ...defaults };
    localStorage.removeItem(SAVE_KEY);
    render();
  }
  if (action === 'remove-dinosaur') {
    document.querySelector('#experiment-one').innerHTML = lightLab({ removed: true, caption: 'Live change · The shadow disappeared' });
    event.target.disabled = true;
    event.target.innerHTML = '<span class="control-icon">✓</span> Dinosaur removed';
    window.setTimeout(() => go('case1-observation', 'The shadow disappeared.'), 850);
  }
  if (action === 'keep-claim') go('case3-predict', 'Your first explanation remains unchanged.');
  if (action === 'finish-rabbit') go('case3-explain', 'Rabbit position recorded.');
  if (action === 'print') window.print();
});

app.addEventListener('input', (event) => {
  if (event.target.id !== 'rabbit-range') return;
  state.shadow_position = Number(event.target.value);
  saveState();
  const lab = document.querySelector('.movable-lab');
  const scale = (1.95 - state.shadow_position * 0.009).toFixed(2);
  const objectX = (31 + state.shadow_position * 0.28).toFixed(1);
  lab?.style.setProperty('--object-x', `${objectX}%`);
  lab?.style.setProperty('--shadow-scale', scale);
  const reading = document.querySelector('#shadow-reading');
  if (reading) reading.textContent = state.shadow_position < 35 ? 'Large' : state.shadow_position > 70 ? 'Small' : 'Medium';
});

app.addEventListener('change', (event) => {
  if (event.target.matches('input[type="radio"]')) {
    document.querySelectorAll(`input[name="${event.target.name}"]`).forEach((input) => input.closest('label')?.classList.toggle('selected', input.checked));
  }
});

app.addEventListener('submit', (event) => {
  const form = event.target.closest('[data-form]');
  if (!form) return;
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const route = form.dataset.form;

  if (route === 'welcome') {
    state = { ...defaults, learner_name: String(data.learner_name).trim() };
    return go('case1');
  }
  if (route === 'case1') {
    state.initial_claim = data.initial_claim.trim();
    state.first_socratic_question = getFirstQuestion(state.initial_claim);
    return go('case1-question', 'First claim saved.');
  }
  if (route === 'case1-question') { state.socratic_response_1 = data.socratic_response_1.trim(); return go('case1-experiment'); }
  if (route === 'case1-observation') { state.remove_object_observation = data.remove_object_observation.trim(); return go('case1-reason'); }
  if (route === 'case1-reason') { state.remove_object_reasoning = data.remove_object_reasoning.trim(); return go('case2-predict'); }
  if (route === 'case2-predict') {
    state.material_prediction = data.material_prediction;
    state.material_reasoning_initial = data.material_reasoning_initial.trim();
    return go('case2-reveal', 'Prediction locked.');
  }
  if (route === 'case2-explain') {
    state.material_observation_explanation = data.material_observation_explanation.trim();
    state.material_question = getMaterialQuestion(state.material_observation_explanation);
    return go('case2-question');
  }
  if (route === 'case2-question') { state.material_socratic_response = data.material_socratic_response.trim(); return go('checkpoint'); }
  if (route === 'checkpoint-edit') { state.revised_claim_1 = data.revised_claim_1.trim(); return go('case3-predict', 'Revised explanation saved separately.'); }
  if (route === 'case3-predict') {
    state.shadow_size_prediction = data.shadow_size_prediction;
    state.shadow_size_reasoning = data.shadow_size_reasoning.trim();
    return go('case3-experiment', 'Prediction locked.');
  }
  if (route === 'case3-explain') {
    state.shadow_experiment_explanation = data.shadow_experiment_explanation.trim();
    state.shadow_question = getShadowQuestion(state.shadow_experiment_explanation);
    return go('case3-question');
  }
  if (route === 'case3-question') { state.shadow_socratic_responses.push(data.shadow_socratic_response.trim()); return go('nurul'); }
  if (route === 'nurul') {
    state.nurul_choice = data.nurul_choice;
    state.nurul_reasoning = data.nurul_reasoning.trim();
    state.nurul_question = getNurulQuestion(state.nurul_choice);
    return go('nurul-followup');
  }
  if (route === 'nurul-followup') { state.nurul_followup = data.nurul_followup.trim(); return go('case4-predict'); }
  if (route === 'case4-predict') {
    state.conditions_prediction = data.conditions_prediction;
    state.conditions_reasoning = data.conditions_reasoning.trim();
    return go('case4-reveal', 'Prediction recorded.');
  }
  if (route === 'case4-explain') {
    state.conditions_explanation = data.conditions_explanation.trim();
    state.final_question = nextFinalQuestion();
    state.final_questions_asked.push(state.final_question);
    return go('final-interrogation');
  }
  if (route === 'final-interrogation') {
    state.final_interrogation_responses.push(data.final_interrogation_response.trim());
    if (explanationIsReady() || state.final_interrogation_responses.length >= 3) return go('final-explanation', 'Final interrogation complete.');
    state.final_question = nextFinalQuestion();
    state.final_questions_asked.push(state.final_question);
    return go('final-interrogation');
  }
  if (route === 'final-explanation') {
    state.final_shadow_explanation = data.final_shadow_explanation.trim();
    state.final_size_explanation = data.final_size_explanation.trim();
    state.thinking_mirror = buildThinkingMirror();
    return go('mirror', 'Your first and final explanations are ready to compare.');
  }
  if (route === 'reflection') {
    state.reflection_1 = data.reflection_1.trim();
    state.reflection_2 = data.reflection_2.trim();
    state.reflection_3 = data.reflection_3.trim();
    return go('debrief', 'The concept debrief is now unlocked.');
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && drawerOpen) { drawerOpen = false; render(); }
});

render();
