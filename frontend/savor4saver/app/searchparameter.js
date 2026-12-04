//this builds the spoonacular search request from the search text and filters
export function buildSearchParams(term, filters = {}, apiKey = '') {
  const trimmed = (term || '').trim();
  if (!trimmed) return null;

  const params = new URLSearchParams({
    includeIngredients: trimmed,
    sort: 'popularity',
    sortDirection: 'desc',
    addRecipeInformation: 'true',
    number: '12',
    apiKey,
  });

  //this joins checkbox lists with commas and skips empty filters
  for (const [key, value] of Object.entries(filters)) {
    const joined = Array.isArray(value) ? value.join(',') : value;
    if (joined) params.set(key, joined);
  }
  return params;
}