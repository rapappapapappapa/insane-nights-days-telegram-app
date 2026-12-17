const test = require('node:test');
const assert = require('node:assert');
const { groupTeam } = require('../utils/collectifTeam');

test('groupTeam range les membres par groupe et par position, DJs avec leur profil', () => {
  const t0 = new Date('2026-12-01');
  const team = groupTeam(
    [
      { id: 'b2', group: 'BUREAU', name: 'Léa', role: 'Vice-présidente', position: 1, createdAt: t0 },
      { id: 'b1', group: 'BUREAU', name: 'Ezekiel', role: 'Président', position: 0, createdAt: t0 },
      {
        id: 'd1',
        group: 'DJ',
        name: 'ancien nom',
        role: null,
        position: 0,
        createdAt: t0,
        dj: { id: 'dj-1', artistName: 'Noxem', profileImage: '/uploads/a.jpg', genre: 'Techno' },
      },
      { id: 'v1', group: 'BENEVOLE', name: 'Max', role: 'Accueil', position: 0, createdAt: t0 },
    ],
    (u) => `https://cdn${u}`,
  );
  assert.deepStrictEqual(team.bureau.map((m) => m.name), ['Ezekiel', 'Léa']);
  assert.deepStrictEqual(team.djs[0], {
    id: 'd1',
    group: 'DJ',
    name: 'Noxem',
    role: 'Techno',
    djId: 'dj-1',
    profileImage: 'https://cdn/uploads/a.jpg',
  });
  assert.strictEqual(team.benevoles[0].role, 'Accueil');
});
