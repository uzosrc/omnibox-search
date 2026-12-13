import { buildNpmSearchUrl, getSearchResults } from "../lib/npm.ts"
import { buildDefaultSuggestion, buildSuggestResult } from "../lib/omnibox.ts"

const packageURLCache = new Map<string, URL>()

const suggestResultCache = new Map<string, Browser.omnibox.SuggestResult[]>()

export default defineBackground({
  type: "module",
  main() {
    browser.omnibox.onInputChanged.addListener(async (text, suggest) => {
      await browser.omnibox.setDefaultSuggestion(buildDefaultSuggestion(text))

      if (text.length >= 2 && text.length <= 64) {
        let suggestResults: Browser.omnibox.SuggestResult[]
        const cachedSuggestResults = suggestResultCache.get(text)
        if (cachedSuggestResults) {
          suggestResults = cachedSuggestResults
        } else {
          const searchResults = await getSearchResults(text)
          for (const result of searchResults) {
            packageURLCache.set(result.name, result.url)
          }
          suggestResults = searchResults.map(result => buildSuggestResult(result, text))
          suggestResultCache.set(text, suggestResults)

          /* const exactlyMatchingResult = searchResults.find(result => result.name === text)
          if (exactlyMatchingResult) {
            await browser.omnibox.setDefaultSuggestion({
              description: exactlyMatchingResult.description
                ? `<match>${exactlyMatchingResult.name}</match><dim> - ${escapeHtml(exactlyMatchingResult.description)}</dim>`
                : `<match>${exactlyMatchingResult.name}</match>`,
            })
          } */
        }

        let defaultResult: Browser.omnibox.DefaultSuggestResult | undefined

        let filteredSuggestResults = suggestResults.filter(result => {
          if (result.content === text) {
            defaultResult = { description: result.description }
            return false
          }
          return true
        })

        if (defaultResult) {
          await browser.omnibox.setDefaultSuggestion(defaultResult)
        }

        suggest(filteredSuggestResults)
      }
    })

    browser.omnibox.onInputEntered.addListener((text, disposition) => {
      if (!text) {
        return
      }

      const url = (packageURLCache.get(text) ?? buildNpmSearchUrl(text)).toString()

      switch (disposition) {
        case "currentTab":
          void browser.tabs.update({ url })
          break
        case "newForegroundTab":
          void browser.tabs.create({ url })
          break
        case "newBackgroundTab":
          void browser.tabs.create({ url, active: false })
          break
      }
    })

    // Set the default suggestion when the omnibox input is started
    /* browser.omnibox.onInputStarted.addListener(async () => {
      await browser.omnibox.setDefaultSuggestion({
        description: import.meta.env.CHROME
          ? "&lt;Enter Search Keywords&gt;"
          : "<Enter Search Keywords>",
      })
    }) */
  },
})
