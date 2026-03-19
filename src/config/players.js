// ═══════════════════════════════════════════════════════════════
// COMO ADICIONAR UM NOVO JOGADOR:
// 1. Copie um bloco abaixo e preencha os campos
// 2. Coloque o PNG do avatar em public/assets/avatars/
// 3. O jogador aparece automaticamente na tela de seleção
// ═══════════════════════════════════════════════════════════════

export const PLAYERS = [
  { id: 1, name: 'Henrique',     avatar: 'avatar_henrique',    avatarPath: 'assets/avatars/henrique.png',    color: 0x4FC3F7, accentColor: '#4FC3F7', drinkLine: 'Henrique, nem um algoritmo te salva agora! 🖥️🍺' },
  { id: 2, name: 'Grazi',        avatar: 'avatar_grazi',       avatarPath: 'assets/avatars/grazi.png',       color: 0x00CED1, accentColor: '#00CED1', drinkLine: 'Grazi, nem em casa você se salva! 🏠🍺' },
  { id: 3, name: 'JV',           avatar: 'avatar_joaovictor',  avatarPath: 'assets/avatars/joaovitor.png',  color: 0xFF6B35, accentColor: '#FF6B35', drinkLine: 'JV, seu complexo te atrapalhou! 👑🍺' },
  { id: 4, name: 'JP',           avatar: 'avatar_joaopedro',   avatarPath: 'assets/avatars/joaopedro.png',   color: 0x39FF14, accentColor: '#39FF14', drinkLine: 'Você é lindo, não tem problema errar 😍' },
  { id: 5, name: 'Heloá',        avatar: 'avatar_heloa',       avatarPath: 'assets/avatars/heloa.png',       color: 0xFF69B4, accentColor: '#FF69B4', drinkLine: 'Heloá, isso não era do quiz biomedicina! 🍺' },
  { id: 6, name: 'Helen',       avatar: 'avatar_helen',      avatarPath: 'assets/avatars/helen.png',      color: 0xFFD700, accentColor: '#FFD700', drinkLine: 'Helen, bebe! 🍺' },
  { id: 7, name: 'Isabella',     avatar: 'avatar_isabella',    avatarPath: 'assets/avatars/isabella.png',    color: 0xDA70D6, accentColor: '#DA70D6', drinkLine: 'Isabella, perdeu igual seu time! 👸🍺' },
  { id: 8, name: 'Lucas',        avatar: 'avatar_lucas',       avatarPath: 'assets/avatars/lucas.png',       color: 0xFF4500, accentColor: '#FF4500', banned: true, drinkLine: 'Lucas, nem o bigode te salvou! 💪🍺' },
  { id: 9, name: 'Júlia Vargas', avatar: 'avatar_julia',       avatarPath: 'assets/avatars/julia.png',       color: 0x9B59B6, accentColor: '#9B59B6', drinkLine: 'Júlia, sua calça da Gucci não te salvou! 🎸🍺' },
];

// IDs dos jogadores selecionados para a sessão atual
// (persiste enquanto a aba do browser estiver aberta)
const _selected = new Set();

export const isSelected      = (id) => _selected.has(id);
export const togglePlayer    = (id) => { _selected.has(id) ? _selected.delete(id) : _selected.add(id); };
export const getActivePlayers = ()  => PLAYERS.filter(p => _selected.has(p.id));
export const getSelectedCount = ()  => _selected.size;
