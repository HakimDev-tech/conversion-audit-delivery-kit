export const PILLARS = {
  clarity: "Clarté & Offre",
  friction: "Friction & Capture",
  proof: "Preuve & Confiance",
  performance: "Performance & Résilience"
};

export const AUDIT_CRITERIA = [
  { id: "hero_value", pillar: "clarity", weight: 10, label: "Proposition de valeur au-dessus de la ligne de flottaison", fix: "Clarifier le bénéfice chiffré et la cible en 1 phrase + CTA visible." },
  { id: "offer_scope", pillar: "clarity", weight: 7, label: "Périmètre & livrables explicites", fix: "Lister ce qui est inclus/exclu et le délai de livraison." },
  { id: "pricing_clarity", pillar: "clarity", weight: 6, label: "Lisibilité tarifaire / ancrage", fix: "Afficher une fourchette, un ticket d'entrée ou un devis cadré." },
  { id: "faq_objections", pillar: "clarity", weight: 5, label: "FAQ anti-objections ciblée", fix: "Répondre aux 3 freins majeurs (délai, support, garantie 30j)." },
  { id: "form_fields", pillar: "friction", weight: 9, label: "Formulaire court (<= 3 champs essentiels)", fix: "Supprimer les champs non bloquants et activer l'auto-complétion." },
  { id: "cta_contrast", pillar: "friction", weight: 7, label: "Contraste & hiérarchie du CTA principal", fix: "Limiter à 1 action primaire par section avec contraste AA+." },
  { id: "nav_focus", pillar: "friction", weight: 5, label: "Navigation épurée sur page de conversion", fix: "Retirer les liens sortants distractifs sur les landing pages." },
  { id: "async_path", pillar: "friction", weight: 6, label: "Parcours asynchrone sans appel obligatoire", fix: "Proposer un brief écrit ou un diagnostic immédiat." },
  { id: "social_proof", pillar: "proof", weight: 9, label: "Preuve sociale vérifiable / études de cas", fix: "Ajouter 1 métrique contextualisée + méthode avant/après." },
  { id: "before_after", pillar: "proof", weight: 7, label: "Comparatif Avant/Après anonymisé", fix: "Montrer l'état initial et le livrable final avec légende." },
  { id: "identity_trust", pillar: "proof", weight: 5, label: "Identité, mentions légales & contact réel", fix: "Renseigner entité, politique de confidentialité et canal de support." },
  { id: "risk_reversal", pillar: "proof", weight: 6, label: "Réduction du risque (garantie / démo / échantillon)", fix: "Offrir un aperçu concret ou des critères d'acceptation écrits." },
  { id: "mobile_layout", pillar: "performance", weight: 8, label: "Ergonomie mobile (cibles tactiles >= 44px)", fix: "Corriger les débordements horizontaux et la taille de police." },
  { id: "load_speed", pillar: "performance", weight: 6, label: "Temps de chargement perçu maîtrisé", fix: "Compresser les images et éviter les scripts bloquants." },
  { id: "error_states", pillar: "performance", weight: 5, label: "Gestion propre des erreurs & états vides", fix: "Remplacer les messages génériques par des actions correctives." },
  { id: "tracking_hygiene", pillar: "performance", weight: 2, label: "Hygiène de mesure (UTM & événements clés)", fix: "Standardiser les paramètres UTM et suivre les clics CTA." }
];

export const LEVEL_LABELS = {
  null: "Non renseigné",
  0: "0 — Critique / Absent",
  1: "1 — Partiel",
  2: "2 — Conforme / Fort"
};

export function normalizeLevel(value) {
  if (value === null || value === undefined || value === "") return null;
  const num = Number(value);
  if (num === 0 || num === 1 || num === 2) return num;
  return null;
}

export function computeAudit(answers = {}, criteria = AUDIT_CRITERIA) {
  const totalMaxWeight = criteria.reduce((acc, c) => acc + c.weight, 0);
  let answeredCount = 0;
  let answeredWeight = 0;
  let earnedPoints = 0;

  const pillarStats = {};
  for (const key of Object.keys(PILLARS)) {
    pillarStats[key] = { name: PILLARS[key], earned: 0, max: 0, answered: 0, total: 0 };
  }

  const gaps = [];

  for (const c of criteria) {
    const level = normalizeLevel(answers[c.id]);
    const p = pillarStats[c.pillar];
    p.total += 1;

    if (level !== null) {
      answeredCount += 1;
      answeredWeight += c.weight;
      const ratio = level / 2;
      const points = c.weight * ratio;
      earnedPoints += points;
      p.earned += points;
      p.max += c.weight;
      p.answered += 1;

      const potentialGain = c.weight * (1 - ratio);
      if (potentialGain > 0) {
        gaps.push({
          id: c.id,
          label: c.label,
          pillar: c.pillar,
          level,
          weight: c.weight,
          potentialGain: Number(potentialGain.toFixed(2)),
          fix: c.fix
        });
      }
    }
  }

  gaps.sort((a, b) => b.potentialGain - a.potentialGain || b.weight - a.weight);

  const score = answeredWeight > 0 ? Math.round((earnedPoints / answeredWeight) * 100) : null;
  const top3Gaps = gaps.slice(0, 3);
  const top3GainPoints = top3Gaps.reduce((acc, g) => acc + g.potentialGain, 0);
  const projectedScore =
    answeredWeight > 0
      ? Math.min(100, Math.round(((earnedPoints + top3GainPoints) / answeredWeight) * 100))
      : null;

  let verdict = "Renseigne au moins un critère pour calculer le score.";
  if (score !== null) {
    if (score >= 85) verdict = "Base solide — optimiser les micro-conversions et la rétention.";
    else if (score >= 65) verdict = "Potentiel réel — corriger les 3 écarts prioritaires avant d'augmenter le trafic.";
    else if (score >= 40) verdict = "Fuite de conversion notable — prioriser clarté de l'offre et friction.";
    else verdict = "Fondations critiques — refondre le haut de page et la preuve avant toute campagne.";
  }

  return {
    score,
    projectedScore,
    answeredCount,
    totalCriteria: criteria.length,
    answeredWeight,
    totalMaxWeight,
    verdict,
    pillarStats,
    top3Gaps
  };
}

export function buildMarkdownReport({ projectName = "Projet sans nom", projectUrl = "", answers = {} }) {
  const summary = computeAudit(answers);
  const lines = [
    `# Rapport d'Audit — ${projectName}`,
    projectUrl ? `- **URL** : ${projectUrl}` : `- **URL** : *Non renseignée*`,
    `- **Score global** : ${summary.score !== null ? `${summary.score}/100` : "Non renseigné"}`,
    `- **Projection Top 3 corrections** : ${summary.projectedScore !== null ? `${summary.projectedScore}/100` : "—"}`,
    `- **Complétude** : ${summary.answeredCount}/${summary.totalCriteria} critères`,
    `- **Diagnostic** : ${summary.verdict}`,
    "",
    "## Scores par pilier"
  ];

  for (const p of Object.values(summary.pillarStats)) {
    const pct = p.max > 0 ? Math.round((p.earned / p.max) * 100) : null;
    lines.push(`- **${p.name}** : ${pct !== null ? `${pct}%` : "Non renseigné"} (${p.answered}/${p.total})`);
  }

  lines.push("", "## Top 3 corrections prioritaires");
  if (summary.top3Gaps.length === 0) {
    lines.push("- Aucun écart critique détecté.");
  } else {
    summary.top3Gaps.forEach((g, idx) => {
      lines.push(`${idx + 1}. **${g.label}** (+${g.potentialGain} pts pondérés) — ${g.fix}`);
    });
  }

  return lines.join("\n");
}
