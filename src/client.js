/**
 * dsh-workspace-auto-sort — client half.
 *
 * Why a client half at all: the host half is host-only, so the Plugins
 * page's settings tab had nothing to render. The form controller
 * (`ctx.configForms.get`) already knows the volatile fields from the
 * host `Config` schema; this half only draws them into the bundle's
 * `plugins.bundle.config` slot and forwards edits through
 * `form.set(...)`, which writes the settings document and fires
 * `settings/document-updated` so the host re-reads without a restart.
 */
window.__ModuleLoader__.load({
  id: '@dsh-plugins/dsh-workspace-auto-sort',
  factory: (require) => {
    const React = require('react')
    const h = React.createElement

    const NAMESPACE = 'workspace-auto-sort'
    const PACKAGE = '@dsh-plugins/dsh-workspace-auto-sort'

    const ACTIVITY_OPTIONS = ['prompt', 'any', 'agent-first']
    const SCOPE_OPTIONS = ['all', 'outermost']

    function AutoSortSettings(props) {
      const form = props.form
      if (!form) return null
      const snapshot = React.useSyncExternalStore(
        form.subscribe.bind(form),
        form.getSnapshot.bind(form),
      )
      if (snapshot.status !== 'ready' || snapshot.value === undefined) {
        return h('div', { style: { fontSize: '13px', color: 'var(--dsw-alias-label-secondary)' } },
          snapshot.status === 'loading' ? 'Loading settings…' : 'Settings unavailable')
      }
      const value = snapshot.value
      const fieldStyle = { display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }
      const labelStyle = { fontSize: '13px', fontWeight: 600 }
      const hintStyle = { fontSize: '12px', color: 'var(--dsw-alias-label-secondary)' }
      const inputStyle = {
        font: 'inherit', fontSize: '13px', padding: '4px 8px',
        borderRadius: '8px', border: '1px solid var(--dsw-alias-border-l2)',
        background: 'transparent', color: 'inherit',
      }
      return h('div', { style: { padding: '4px 0' } }, [
        h('div', { key: 'activity', style: fieldStyle }, [
          h('label', { key: 'l', style: labelStyle, htmlFor: 'auto-sort-activity' }, 'Activity (recency basis)'),
          h('select', {
            key: 's', id: 'auto-sort-activity',
            style: { ...inputStyle, backgroundColor: '#2a2a2a', color: '#e6e6e6' },
            value: ACTIVITY_OPTIONS.includes(value.activity) ? value.activity : 'prompt',
            onChange: (event) => { void form.set('activity', event.target.value) },
          }, ACTIVITY_OPTIONS.map((option) => h('option', {
            key: option, value: option,
            style: { backgroundColor: '#2a2a2a', color: '#e6e6e6' },
          }, option))),
          h('span', { key: 'h', style: hintStyle },
            'agent-first: only turn/end counts as an agent reply (first rank), user messages second.'),
        ]),
        h('div', { key: 'scope', style: fieldStyle }, [
          h('label', { key: 'l', style: labelStyle, htmlFor: 'auto-sort-scope' }, 'Scope'),
          h('select', {
            key: 's', id: 'auto-sort-scope',
            style: { ...inputStyle, backgroundColor: '#2a2a2a', color: '#e6e6e6' },
            value: SCOPE_OPTIONS.includes(value.scope) ? value.scope : 'all',
            onChange: (event) => { void form.set('scope', event.target.value) },
          }, SCOPE_OPTIONS.map((option) => h('option', {
            key: option, value: option,
            style: { backgroundColor: '#2a2a2a', color: '#e6e6e6' },
          }, option))),
        ]),
        h('div', { key: 'debounce', style: fieldStyle }, [
          h('label', { key: 'l', style: labelStyle, htmlFor: 'auto-sort-debounce' }, 'Debounce (ms)'),
          h('input', {
            key: 'i', id: 'auto-sort-debounce', type: 'number', min: 0, step: 1, style: inputStyle,
            value: Number.isFinite(value.debounceMs) ? value.debounceMs : 750,
            onChange: (event) => {
              const parsed = Number(event.target.value)
              if (Number.isInteger(parsed) && parsed >= 0) void form.set('debounceMs', parsed)
            },
          }),
        ]),
      ])
    }

    const plugin = {
      name: 'ui-dsh-workspace-auto-sort',
      inject: ['slots', 'configForms'],
      apply(ctx) {
        const form = ctx.configForms.get(NAMESPACE)
        ctx.slots.inject('plugins.bundle.config', () => ctx.slots.register(
          { name: 'plugins.bundle.config', key: PACKAGE, inject: () => ({ form }) },
          AutoSortSettings,
        ))
      },
    }
    return plugin
  },
})
