// Anonymous PostgREST client. No session cookies or user-supplied headers.
/** @param {{origin: string, key: string}} config */
export async function fetchCatalog({origin, key}, request = fetch) {
  const response = await request(origin + '/rest/v1/rpc/catalog_snapshot', {
    method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'},
    body: '{}', cache: 'no-store', credentials: 'omit', redirect: 'error',
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error('Catalog unavailable (' + response.status + ')');
  return response.json();
}
