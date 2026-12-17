/** Collectifs : formulaire d’adhésion HelloAsso (organisateur) et adhésion (Communauté). */
export function createCollectifsApiMethods({ apiRequest, API_CONFIG }) {
  return {
    getCollectifSettings: async (token) =>
      apiRequest('/api/booker/me/collectif-settings', { noCache: true }, token),

    updateCollectifSettings: async (token, settings) =>
      apiRequest('/api/booker/me/collectif-settings', { method: 'PUT', body: JSON.stringify(settings) }, token),

    getCollectifTeam: async (token) =>
      apiRequest('/api/booker/me/collectif-team', { noCache: true }, token),

    /** member : { group: 'BUREAU' | 'DJ' | 'BENEVOLE', name, role, djId } */
    addCollectifTeamMember: async (token, member) =>
      apiRequest('/api/booker/me/collectif-team', { method: 'POST', body: JSON.stringify(member) }, token),

    removeCollectifTeamMember: async (token, memberId) =>
      apiRequest(`/api/booker/me/collectif-team/${memberId}`, { method: 'DELETE' }, token),

    uploadCollectifTeamPhoto: async (token, memberId, imageUri) => {
      const formData = new FormData();
      formData.append('image', { uri: imageUri, type: 'image/jpeg', name: 'member.jpg' });
      const res = await fetch(`${API_CONFIG.BASE_URL}/api/booker/me/collectif-team/${memberId}/photo`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' },
        body: formData,
      });
      return res.json();
    },

    getCollectifMembers: async (token) =>
      apiRequest('/api/booker/me/collectif-members', { noCache: true }, token),

    getCollectifMembership: async (token, bookerId) =>
      apiRequest(`/api/collectifs/${bookerId}/membership`, { noCache: true }, token),

    /** Vérifie sur HelloAsso une adhésion payée avec l’email du compte. */
    syncCollectifMembership: async (token, bookerId) =>
      apiRequest(`/api/collectifs/${bookerId}/membership/sync`, { method: 'POST' }, token),

    getMyCollectifMemberships: async (token) =>
      apiRequest('/api/user/me/collectif-memberships', { noCache: true }, token),

    /** Apparaître (ou non) dans la galerie des adhérents du profil public du collectif. */
    setCollectifMembershipVisibility: async (token, membershipId, showOnProfile) =>
      apiRequest(
        `/api/user/me/collectif-memberships/${membershipId}/visibility`,
        { method: 'PUT', body: JSON.stringify({ showOnProfile }) },
        token,
      ),
  };
}
