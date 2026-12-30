module.exports = {
  // Workspace templates, including the strings rendered at runtime, live here.
  content: { relative: true, files: ['./index.html'] },
  theme: {
    extend: {
      colors: {
        fusion: 'rgb(var(--fusion-rgb) / <alpha-value>)',
        'fusion-line': 'var(--control-line)',
        'fusion-tint': 'var(--tint)',
        'fusion-wash': 'var(--wash)'
      }
    }
  }
};
