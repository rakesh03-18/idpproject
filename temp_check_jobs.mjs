const res = await fetch('http://localhost:5174/api/search/jobs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ location: 'bengaluru', query: 'python' }),
});
const data = await res.json();
const items = (data.items || []).slice(0, 10).map((x) => ({
  title: x.title,
  location: x.location,
  country: x.country,
  city: x.city,
  source: x.source,
  score: x.locationScore,
}));
console.log(JSON.stringify(items, null, 2));
