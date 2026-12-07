import type { HighlighterCore } from 'shiki/core'

let highlighterPromise: Promise<HighlighterCore> | null = null

export function getDemoHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = (async () => {
      const [
        { createHighlighterCore },
        { createJavaScriptRegexEngine },
        langVue,
        langVueHtml,
        langTs,
        themeLight,
        themeDark,
      ] = await Promise.all([
        import('shiki/core'),
        import('shiki/engine/javascript'),
        import('shiki/langs/vue.mjs').then((m) => m.default),
        import('shiki/langs/vue-html.mjs').then((m) => m.default),
        import('shiki/langs/typescript.mjs').then((m) => m.default),
        import('shiki/themes/github-light.mjs').then((m) => m.default),
        import('shiki/themes/github-dark.mjs').then((m) => m.default),
      ])

      return createHighlighterCore({
        themes: [themeLight, themeDark],
        langs: [langVue, langVueHtml, langTs],
        engine: createJavaScriptRegexEngine({ forgiving: true }),
      })
    })()
  }
  return highlighterPromise
}

export function detectSnippetLang(code: string): 'vue' | 'vue-html' | 'ts' {
  const trimmed = code.trim()
  if (/^(import|export|const|let|var|function|async|await|toast\.|\/\/|\/\*)/.test(trimmed)) {
    return 'ts'
  }
  if (trimmed.includes('<template') && trimmed.includes('<script')) {
    return 'vue'
  }
  return 'vue-html'
}
