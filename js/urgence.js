// Fiche d'urgence : informations vitales dans un QR code en TEXTE LISIBLE par n'importe quel lecteur (caméra du téléphone),
// sans application ni réseau, pour un accident. Volontairement NON chiffré : en urgence, personne ne connaît de code.
export const BLOODS = ['', 'O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'Inconnu'];
export const MAX_FIELD = 220; // « particularité » et « conduite à tenir » : une ou deux phrases
export const MAX_BYTES = 900; // au-delà, le QR devient trop dense pour une carte de portefeuille

export const blank = () => ({ id: '', label: '', name: '', lastName: '', firstName: '', birth: '', blood: '', allergies: '', meds: '', conditions: '', devices: '', special: '', care: '',
  contacts: [{ n: '', t: '', r: '' }, { n: '', t: '', r: '' }, { n: '', t: '', r: '' }], doctor: '', doctorTel: '', trust: { n: '', t: '', r: '' }, directives: '', note: '' });

// Nom affiché partout : « Prénom Nom »
export const fullName = f => [clean(f.firstName), clean(f.lastName)].filter(Boolean).join(' ') || clean(f.name);
const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
const fmtBirth = b => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(b || ''); return m ? `${m[3]}/${m[2]}/${m[1]}` : clean(b); };

// Lignes du texte du QR (même texte affiché sur la carte)
export function lines(f) {
  const out = [];
  const add = (k, v) => { v = clean(v); if (v) out.push(`${k}: ${v}`); };
  out.push(`URGENCE MEDICALE - ${clean(f.name) || 'Nom non renseigné'}`);
  add('Né(e) le', fmtBirth(f.birth)); add('Groupe sanguin', f.blood);
  // En tête : un commerçant, un agent de sécurité ou un passant doit lire ceci en premier
  add('A SAVOIR', f.special); add('CONDUITE A TENIR', f.care);
  add('ALLERGIES', f.allergies); add('TRAITEMENTS', f.meds); add('ANTECEDENTS', f.conditions); add('DISPOSITIFS', f.devices);
  const cs = f.contacts.filter(c => clean(c.n) || clean(c.t)).map(c => [clean(c.n), clean(c.r) && `(${clean(c.r)})`, clean(c.t)].filter(Boolean).join(' '));
  if (cs.length) out.push('A PREVENIR: ' + cs.join(' ; '));
  const tr = f.trust || {}; if (clean(tr.n) || clean(tr.t)) out.push('PERSONNE DE CONFIANCE: ' + [clean(tr.n), clean(tr.r) && `(${clean(tr.r)})`, clean(tr.t)].filter(Boolean).join(' '));
  add('DIRECTIVES ANTICIPEES', f.directives);
  add('Medecin', [clean(f.doctor), clean(f.doctorTel)].filter(Boolean).join(' ')); add('Note', f.note);
  return out;
}
export const payload = f => lines(f).join('\n');
export const bytes = f => new TextEncoder().encode(payload(f)).length;
export const isEmergency = text => /^(URGENCE MEDICALE|A SAVOIR:|CONDUITE A TENIR:)/.test(String(text).trim());

// ---- QR « discret » : uniquement « À savoir » + « Conduite à tenir » (petit, à coller ou glisser n'importe où) ----
export function miniLines(f) {
  const out = []; // volontairement sans titre « URGENCE MEDICALE » : seulement les deux lignes utiles
  const add = (k, v) => { v = clean(v); if (v) out.push(`${k}: ${v}`); };
  add('A SAVOIR', f.special); add('CONDUITE A TENIR', f.care);
  return out;
}
export const hasMini = f => !!(clean(f.special) || clean(f.care));
export const miniPayload = f => miniLines(f).join('\n');
export const miniBytes = f => new TextEncoder().encode(miniPayload(f)).length;

// ---- Situations courantes → « Ce qu'il faut savoir sur moi » (phrase neutre, SANS nom de maladie) + « Conduite à tenir » pré-remplis (conseils généraux pour un passant, à adapter avec le médecin) ----
export const PRESETS = [
  { k: 'tsa', label: 'Trouble du spectre autistique', special: 'Besoin de calme, de phrases courtes et de temps', care: 'Parler calmement, phrases courtes. Ne pas toucher ni crier. L’isoler du bruit et de la foule, lui laisser du temps. Appeler la personne à prévenir.' },
  { k: 'epi', label: 'Épilepsie', special: 'Peut faire une crise : perte de contact, mouvements involontaires', care: 'Pendant la crise : ne rien mettre dans la bouche, ne pas la retenir, protéger la tête. Après : la mettre sur le côté. Appeler le 15 si la crise dure plus de 5 min ou en cas de blessure.' },
  { k: 'dia', label: 'Diabète (sous insuline)', special: 'Peut faire un malaise lié au taux de sucre', care: 'Malaise, sueurs, confusion : si elle est consciente, donner du sucre (jus, 3 morceaux). Si elle est inconsciente : ne rien donner à boire, la mettre sur le côté, appeler le 15.' },
  { k: 'sch', label: 'Schizophrénie', special: 'Besoin de calme et de douceur ; peut être perturbé(e) par la foule et le bruit', care: 'Parler calmement, sans contredire ni se moquer. Rester à distance, éviter la foule et le bruit. Ne pas la toucher sans prévenir. Appeler un proche, ou le 15 en cas de danger.' },
  { k: 'bip', label: 'Trouble bipolaire', special: 'Besoin de calme ; peut être très agité(e) ou très fatigué(e)', care: 'Parler calmement, sans élever la voix ni contredire. Éviter la foule et le bruit. Appeler la personne à prévenir ; le 15 si elle est en danger ou met autrui en danger.' },
  { k: 'ang', label: 'Crise d’angoisse / trouble anxieux', special: 'Peut faire une crise d’angoisse', care: 'Rester près d’elle, calme. La faire respirer lentement avec vous, l’isoler du bruit. Ne pas minimiser. Appeler un proche si la crise persiste.' },
  { k: 'ast', label: 'Asthme', special: 'Peut avoir une crise de gêne respiratoire', care: 'Crise : l’asseoir, l’aider à prendre son inhalateur (souvent bleu) qu’elle a sur elle. Rester calme. Appeler le 15 si pas d’amélioration rapide ou lèvres bleutées.' },
  { k: 'all', label: 'Allergie sévère (risque de choc)', special: 'Risque de réaction allergique grave', care: 'Gonflement du visage ou gêne respiratoire : l’aider à utiliser son stylo d’adrénaline (cuisse) et appeler le 15 immédiatement. Ne pas la laisser seule.' },
  { k: 'car', label: 'Maladie cardiaque', special: 'Fragilité du cœur : risque de malaise', care: 'Douleur dans la poitrine ou malaise : l’asseoir au calme, appeler le 15, ne pas la laisser seule. Inconsciente et ne respire pas : massage cardiaque et défibrillateur.' },
  { k: 'ant', label: 'Sous anticoagulants', special: 'Prend un médicament qui fait saigner plus longtemps', care: 'En cas de chute, de choc à la tête ou de saignement, même léger : appuyer fermement sur la plaie et appeler le 15.' },
  { k: 'alz', label: 'Maladie d’Alzheimer / troubles de la mémoire', special: 'Peut être désorienté(e) et ne pas retrouver son chemin', care: 'Peut être désorientée. Parler doucement, sans la contredire, ne pas la laisser partir seule. Appeler la personne à prévenir indiquée.' },
  { k: 'dis', label: 'Déficience intellectuelle (ex. trisomie 21)', special: 'Besoin de mots simples et de bienveillance', care: 'Parler simplement et avec bienveillance, sans la brusquer. Ne pas la laisser seule. Appeler la personne à prévenir.' },
  { k: 'sou', label: 'Surdité / malentendant', special: 'Entend très mal ou pas du tout', care: 'Ne comprend pas à l’oral : se placer face à elle, articuler, écrire ou faire des gestes. Ne pas crier.' },
];
const KEY = 'urgPresets';
export function loadCustom() {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter(p => p && p.label && p.care) : []; } catch { return []; }
}
export function saveCustom(list) { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* ignoré */ } }

// Taille minimale d'impression (cm) d'un QR (marge comprise) pour rester lisible : ~0,45 mm par module
export function minSizeCm(svg) {
  const m = /viewBox="0 0 (\d+) /.exec(svg); const mods = m ? +m[1] / 4 : 0; // cellSize 4, marge comprise
  return Math.ceil(mods * 0.45 / 10 * 2) / 2; // arrondi au 0,5 cm supérieur
}
