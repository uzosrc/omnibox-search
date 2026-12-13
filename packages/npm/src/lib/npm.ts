const NPM_REGISTRY_ENDPOINT = new URL("https://registry.npmjs.com")

export interface PackageInfo {
  readonly name: string
  readonly description?: string
  readonly url: URL
}

export function buildNpmSearchUrl(text: string): URL {
  const url = new URL("https://www.npmjs.com/search")
  url.searchParams.set("q", text)
  return url
}

export async function getSearchResults(text: string): Promise<PackageInfo[]> {
  const headers = new Headers({ Accept: "application/json" })
  const init = { method: "GET", headers }

  // Build the URL for the search API endpoint with query parameters
  const url = new URL("-/v1/search", NPM_REGISTRY_ENDPOINT)
  url.searchParams.set("text", text)
  url.searchParams.set("size", "10")

  const request = new Request(url, init)

  const response = await fetch(request)
  if (response.status !== 200) {
    return []
  }

  const searchResult: SearchResult = await response.json()

  return searchResult.objects.map(data => ({
    name: data.package.name,
    ...(data.package.description ? { description: data.package.description } : {}),
    url: new URL(data.package.links.npm),
  }))
}

interface SearchResult {
  readonly objects: {
    readonly package: {
      readonly name: string
      readonly description?: string
      readonly links: { readonly npm: string }
    }
  }[]
}
