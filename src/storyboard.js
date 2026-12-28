// TRYME Storyboard — theo dõi tiến độ kịch bản dẫn dắt & phát sự kiện chuyển đổi sạch.
import { t } from './i18n.js';

const PRESET_EVENT_RULES = {
  suite: [
    { stepId: 'snap', events: ['window:snap'] },
    { stepId: 'mic',  events: ['mic:toggle'] },
    { stepId: 'clip', events: ['clipboard:preview'] },
    { stepId: 'pet',  events: ['pet:interact', 'focus:start', 'focus:complete'] }
  ],
  piewheel: [
    { stepId: 'open', events: ['piewheel:open'] },
    { stepId: 'snap', events: ['window:snap'] },
    { stepId: 'text', events: ['text:transform'] }
  ],
  'dynamic-island': [
    { stepId: 'mic',  events: ['mic:toggle'] },
    { stepId: 'clip', events: ['clipboard:preview'] },
    { stepId: 'live', events: ['download:start', 'focus:start', 'media:toggle'] }
  ],
  'desktop-pet': [
    { stepId: 'pet',   events: ['pet:interact'] },
    { stepId: 'focus', events: ['focus:start', 'focus:complete'] },
    { stepId: 'room',  events: ['pet:room', 'pet:cosmetic', 'pet:decor'] }
  ]
};

export function getQuestSteps(state) {
  const str = t(state.lang);
  const list = str.quests[state.preset] || str.quests.suite;
  return list.map(q => ({ ...q, done: state.completedSteps.includes(q.id) }));
}

export function attachStoryboard(kernel, { onTelemetry } = {}) {
  const notify = (name, detail = {}) => {
    if (typeof onTelemetry === 'function') onTelemetry(name, detail);
  };

  let started = false;
  let finishedPreset = '';

  const unsub = kernel.on('*', ({ event }, state) => {
    if (event === 'preset:change' || event === 'sandbox:reset') {
      started = false;
      finishedPreset = '';
      return;
    }
    const rules = PRESET_EVENT_RULES[state.preset] || PRESET_EVENT_RULES.suite;
    let newlyDone = false;
    for (const rule of rules) {
      if (rule.events.includes(event)) {
        if (!started) {
          started = true;
          notify('tryme-start', { preset: state.preset });
        }
        if (kernel.markStepDone(rule.stepId)) {
          newlyDone = true;
          notify('tryme-step', { preset: state.preset, stepId: rule.stepId });
        }
      }
    }
    if (newlyDone) {
      const latest = kernel.getState();
      const allComplete = rules.every(r => latest.completedSteps.includes(r.stepId));
      if (allComplete && finishedPreset !== latest.preset) {
        finishedPreset = latest.preset;
        notify('tryme-complete', { preset: latest.preset });
      }
    }
  });

  return { dispose: unsub };
}
