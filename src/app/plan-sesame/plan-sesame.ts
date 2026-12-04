import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FigureGratuiteComponent, NomFigure } from '../shared/figure-gratuite/figure-gratuite';

interface SesameItem {
  title: string;
  /** Figure affichée en tête de carte. */
  figure: NomFigure;
  color: string;     // ex: "green-600"
  content: string[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-plan-sesame',
  standalone: true,
  imports: [CommonModule, FigureGratuiteComponent],
  templateUrl: './plan-sesame.html'
})
export class PlanSesameComponent {

  sesameData: SesameItem[] = [

    {
      title: "Conditions d'éligibilité",
      figure: 'personne-agee',
      color: "green-600",
      content: [
        "Être âgé de 60 ans ou plus",
        "Être de nationalité sénégalaise",
        "Avoir une carte d’identité numérisée",
        "Respecter la pyramide sanitaire"
      ]
    },

    {
      title: "Structures concernées",
      figure: 'hopital',
      color: "blue-600",
      content: [
        "Postes de santé (1ère intention)",
        "Centres de santé",
        "Hôpitaux de niveau 1, 2 et 3 sur référence",
        "Établissements publics non hospitaliers"
      ]
    },

    {
      title: "Soins gratuits",
      figure: 'stethoscope',
      color: "emerald-600",
      content: [
        "Consultations",
        "Médicaments essentiels",
        "Examens complémentaires",
        "Actes médico-chirurgicaux",
        "Hospitalisations"
      ]
    },

    {
      title: "Particularités de prise en charge",
      figure: 'info',
      color: "orange-600",
      content: [
        "100% de prise en charge pour PAF",
        "Complémentaire si déjà IPRES / FNR",
        "Respect du système de référence"
      ]
    },

    {
      title: "Actes exclus",
      figure: 'exclus',
      color: "red-600",
      content: [
        "Prothèses (dentaires, hanches, etc.)",
        "Pacemakers",
        "Chirurgie esthétique",
        "IRM et Scanners (hors urgences)",
        "Soins non essentiels"
      ]
    },

  ];

}
