/** Équipe affichée sur le profil d’un collectif : bureau, DJs, bénévoles. */
const TEAM_GROUPS = ['BUREAU', 'DJ', 'BENEVOLE'];
const TEAM_MAX = 150;

const teamInclude = { dj: { select: { id: true, artistName: true, profileImage: true, genre: true } } };

function formatTeamMember(m, normalizeUrl = (u) => u) {
  return {
    id: m.id,
    group: m.group,
    name: m.dj?.artistName || m.name,
    role: m.role || (m.group === 'DJ' ? m.dj?.genre || null : null),
    djId: m.dj?.id || null,
    profileImage: (m.profileImage || m.dj?.profileImage) ? normalizeUrl(m.profileImage || m.dj?.profileImage) : null,
  };
}

/** { bureau: [], djs: [], benevoles: [] } dans l’ordre choisi par le collectif. */
function groupTeam(rows, normalizeUrl) {
  const sorted = [...rows].sort((a, b) => a.position - b.position || new Date(a.createdAt) - new Date(b.createdAt));
  const team = { bureau: [], djs: [], benevoles: [] };
  for (const m of sorted) {
    const item = formatTeamMember(m, normalizeUrl);
    if (m.group === 'BUREAU') team.bureau.push(item);
    else if (m.group === 'DJ') team.djs.push(item);
    else team.benevoles.push(item);
  }
  return team;
}

module.exports = { TEAM_GROUPS, TEAM_MAX, teamInclude, formatTeamMember, groupTeam };
