import { readFileSync } from 'node:fs'

/**
 * Preprocessor that converts uni-app conditional compilation (#ifdef / #ifndef)
 * and uni-app built-in tags (<view>, <text>, <image>) into clean pure Vue 3 Web code.
 */

const DIRECTIVE_RE =
  /^\s*(?:\/\/|\/\*|<!--)\s*#(ifdef|ifndef|endif)\b(?:\s+([A-Za-z0-9_|&\-\s]+?))?\s*(?:\*\/|-->)?\s*$/

function evalCondition(expr, activeDefines) {
  const parts = expr
    .split('||')
    .map((part) => part.trim())
    .filter(Boolean)
  return parts.some((part) => activeDefines.has(part))
}

/**
 * Strip uni-app conditional compilation blocks for the given active defines (e.g. ['H5']).
 */
export function stripUniDirectives(code, defines = ['H5']) {
  const active = new Set(defines)
  const lines = code.split(/\r?\n/)
  const stack = []
  const output = []

  for (const line of lines) {
    const match = DIRECTIVE_RE.exec(line)
    if (match) {
      const [, kind, rawExpr = ''] = match
      if (kind === 'ifdef') {
        stack.push(evalCondition(rawExpr, active))
      } else if (kind === 'ifndef') {
        stack.push(!evalCondition(rawExpr, active))
      } else if (kind === 'endif') {
        stack.pop()
      }
      continue
    }
    if (stack.every(Boolean)) {
      output.push(line)
    }
  }
  return output.join('\n')
}

/**
 * Transform uni-app tags & attributes inside a Vue SFC template/style into standard Web HTML/CSS.
 */
export function transformUniSfcForWeb(code) {
  let result = stripUniDirectives(code, ['H5'])

  // Transform outer <template>...</template> (greedy match handles nested <template #slot> / <template v-if>)
  const tplStart = result.indexOf('<template>')
  const tplEnd = result.lastIndexOf('</template>')
  if (tplStart !== -1 && tplEnd > tplStart) {
    const inner = result.slice(tplStart + '<template>'.length, tplEnd)
    let html = inner
      .replace(/<view(?=[\s/>])/g, '<div')
      .replace(/<\/view>/g, '</div>')
      .replace(/<text(?=[\s/>])/g, '<span')
      .replace(/<\/text>/g, '</span>')
      .replace(/<image(?=[\s/>])/g, '<img')
      .replace(/<\/image>/g, '</img>')
      // Replace uni-app form-type binding with standard HTML button type
      .replace(/:form-type="([^"]+)"/g, ':type="$1 || \'button\'"')
      // Remove uni-app specific attributes that are meaningless on HTML elements
      .replace(/\s+hover-class="[^"]*"/g, '')
      .replace(/\s+mode="(?:aspectFit|aspectFill|scaleToFill|widthFix|heightFix)"/g, '')
    result = result.slice(0, tplStart) + `<template>${html}</template>` + result.slice(tplEnd + '</template>'.length)
  }

  // Convert external <style src="..."> to @import inside <style> (avoids @vitejs/plugin-vue shared-src descriptor bug)
  result = result.replace(/<style\s+([^>]*?)src="([^"]+)"([^>]*)>\s*<\/style>/g, (_, before, href, after) => {
    const attrs = (before + after).trim()
    return `<style${attrs ? ' ' + attrs : ''}>@import '${href}';</style>`
  })

  // Transform style section: element selectors targeting uni tags -> standard HTML tags
  result = result.replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_, attrs, css) => {
    const webCss = css
      .replace(/(>\s*)text\b/g, '$1span')
      .replace(/(>\s*)view\b/g, '$1div')
    return `<style${attrs}>${webCss}</style>`
  })

  return result
}

/**
 * Vite plugin that transforms uni-app SFC / TS files in `src/` for pure Vue 3 Web bundling.
 */
export function uniToWebVitePlugin(srcDir) {
  const normalizedRoot = srcDir.replace(/\\/g, '/')
  return {
    name: 'liquid-glass-uni-to-web',
    enforce: 'pre',
    load(id) {
      if (id.includes('?')) return null
      const cleanId = id.replace(/\\/g, '/')
      if (!cleanId.startsWith(normalizedRoot)) return null
      if (cleanId.endsWith('.vue')) {
        return transformUniSfcForWeb(readFileSync(cleanId, 'utf8'))
      }
      if (cleanId.endsWith('.ts') || cleanId.endsWith('.js') || cleanId.endsWith('.css') || cleanId.endsWith('.wxss')) {
        return stripUniDirectives(readFileSync(cleanId, 'utf8'), ['H5'])
      }
      return null
    },
  }
}
