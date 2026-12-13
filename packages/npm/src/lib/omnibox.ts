import type { PackageInfo } from "./npm.ts"

export function buildDefaultSuggestion(text: string): Browser.omnibox.DefaultSuggestResult {
  return {
    description: text
      ? `<match>${text}</match> - Search packages on npm`
      : import.meta.env.CHROME
        ? "&lt;Enter Search Keywords&gt;"
        : "<Enter Search Keywords>",
  }
}

export function buildSuggestResult(
  packageInfo: PackageInfo,
  text: string,
): Browser.omnibox.SuggestResult {
  const name = highlightMatch(packageInfo.name, text)
  return {
    content: packageInfo.name,
    description: packageInfo.description ? `${name}<dim> - ${packageInfo.description}</dim>` : name,
  }
}

function highlightMatch(value: string, query: string): string {
  const terms = [...new Set(query.trim().split(/\s+/).filter(Boolean))].sort(
    (a, b) => b.length - a.length,
  )
  if (terms.length === 0) {
    return escapeHtml(value)
  }

  const pattern = new RegExp(terms.map(escapeRegExp).join("|"), "gi")
  let result = ""
  let lastIndex = 0

  for (const match of value.matchAll(pattern)) {
    const index = match.index
    if (index > lastIndex) {
      result += escapeHtml(value.slice(lastIndex, index))
    }
    result += `<match>${escapeHtml(match[0])}</match>`
    lastIndex = index + match[0].length
  }

  if (lastIndex < value.length) {
    result += escapeHtml(value.slice(lastIndex))
  }

  return result
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"'`]/g,
    match =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;", "`": "&#x60;" })[
        match
      ] || match,
  )
}
