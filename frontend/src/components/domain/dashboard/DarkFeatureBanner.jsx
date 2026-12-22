// ============================================================
// Bandeau sombre (carte de mise en avant)
// Ex. « 5 produits expirent dans les 30 prochains jours »
// ============================================================
import { Link } from "react-router-dom";

// ============================================================
// Composant DarkFeatureBanner
// Props :
//   - title       : titre principal
//   - description : sous-texte (optionnel)
//   - ctaLabel    : libellé du bouton d'action (optionnel)
//   - ctaTo       : route cible du bouton
// ============================================================
export default function DarkFeatureBanner({
  title,
  description = "",
  ctaLabel,
  ctaTo,
}) {
  return (
    <section className="bg-dark-feature text-on-dark-feature rounded-lg px-7 py-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="font-headline text-headline-md text-on-dark-feature">
          {title}
        </h2>
        {description && (
          <p className="font-body text-body-md text-light-outline">
            {description}
          </p>
        )}
      </div>

      {ctaLabel && ctaTo && (
        <div className="shrink-0">
          <Link
            to={ctaTo}
            className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 hover:bg-amber-dark transition-colors duration-state-change"
          >
            <span className="font-label text-label-lg">{ctaLabel}</span>
          </Link>
        </div>
      )}
    </section>
  );
}
