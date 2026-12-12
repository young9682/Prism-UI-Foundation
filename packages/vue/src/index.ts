import { defineComponent, h, type PropType } from 'vue';
import { percent, resolveAppearance, type Preset, type Mode, type Palette, type Tone } from '@prism-ui/foundation/theme';

export const ThemeScope = defineComponent({
  name: 'PrismThemeScope',
  props: { preset: String as PropType<Preset>, palette: String as PropType<Palette>, mode: String as PropType<Mode> },
  setup(props, { slots }) {
    return () => {
      const { preset, palette, mode } = resolveAppearance(props);
      return h('div', { class: 'pr-app', 'data-preset': preset, 'data-palette': palette, 'data-theme': mode }, slots.default?.());
    };
  }
});

export const Button = defineComponent({
  name: 'PrismButton',
  props: { primary: Boolean, type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' } },
  setup(props, { slots }) {
    return () => h('button', { type: props.type, class: ['pr-control', { 'pr-primary': props.primary }] }, slots.default?.());
  }
});

export const Card = defineComponent({
  name: 'PrismCard',
  setup(_, { slots }) { return () => h('section', { class: 'pr-panel' }, slots.default?.()); }
});

export const TextField = defineComponent({
  name: 'PrismTextField',
  props: { modelValue: [String, Number] },
  emits: { 'update:modelValue': (value: string) => typeof value === 'string' },
  setup(props, { emit }) {
    return () => h('input', {
      class: 'pr-field', ...(props.modelValue === undefined ? {} : { value: props.modelValue }),
      onInput: (event: Event) => emit('update:modelValue', (event.target as HTMLInputElement).value)
    });
  }
});

export const Badge = defineComponent({
  name: 'PrismBadge',
  props: { tone: { type: String as PropType<Tone>, default: 'quiet' } },
  setup(props, { slots }) {
    return () => h('span', { class: ['pr-badge', 'pr-tone-' + props.tone] }, [
      h('i', { class: 'pr-dot', 'aria-hidden': 'true' }), slots.default?.()
    ]);
  }
});

export const DataTable = defineComponent({
  name: 'PrismDataTable',
  setup(_, { slots }) { return () => h('table', { class: 'pr-table' }, slots.default?.()); }
});

export const Meter = defineComponent({
  name: 'PrismMeter',
  props: { value: { type: Number, required: true }, label: { type: String, required: true } },
  setup(props) {
    return () => {
      const level = percent(props.value);
      return h('div', { class: 'pr-meter', role: 'meter', 'aria-label': props.label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': level },
        [h('span', { style: { width: level + '%' } })]);
    };
  }
});
