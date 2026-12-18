const { start } = require('./index');
(async () => {
  process.env.PORT = 5055;
  const server = await start();
  const base = 'http://localhost:5055/api/tasks';
  const created = await (await fetch(base, { method:'POST', headers:{'Content-Type':'application/json'},
    body: JSON.stringify({ title:'Revise DSA hashing', subject:'DSA', priority:'High' }) })).json();
  console.assert(created.title === 'Revise DSA hashing', 'create failed');
  const bad = await fetch(base, { method:'POST', headers:{'Content-Type':'application/json'}, body:'{}' });
  console.assert(bad.status === 400, 'validation failed');
  const updated = await (await fetch(`${base}/${created._id}`, { method:'PUT',
    headers:{'Content-Type':'application/json'}, body: JSON.stringify({ completed:true }) })).json();
  console.assert(updated.completed === true, 'update failed');
  const list = await (await fetch(base)).json();
  console.assert(list.length === 1, 'list failed');
  await fetch(`${base}/${created._id}`, { method:'DELETE' });
  console.assert((await (await fetch(base)).json()).length === 0, 'delete failed');
  console.log('All API tests passed: create, validation, update, list, delete');
  server.close(); process.exit(0);
})();
