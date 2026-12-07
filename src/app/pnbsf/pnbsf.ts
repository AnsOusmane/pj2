import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FigureGratuiteComponent, NomFigure } from '../shared/figure-gratuite/figure-gratuite';

interface PnbsfItem {
  title: string;
  /** Figure affichée en tête de carte. */
  figure: NomFigure;
  content: string[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-pnbsf',
  standalone: true,
  imports: [CommonModule, FigureGratuiteComponent],
  templateUrl: './pnbsf.html',
  styleUrl: './pnbsf.css',
})
export class PnbsfComponent {

  pnbsfData: PnbsfItem[] = [
    {
    
      title: 'Bénéficiaires du PNBSF',
      figure: 'famille',
      content: [
        'Ménages identifiés comme vulnérables par l’État',
        'Inscrits dans la base nationale du Programme de Bourses de Sécurité Familiale'
      ]
    },
    {
      title: 'Enrôlement à la CSU',
      figure: 'carte-id',
      content: [
        'Immatriculation automatique à la Couverture Sanitaire Universelle',
        'Basée sur les données officielles de la DGPSN'
      ]
    },
    {
      title: 'Adhésion et cotisation',
      figure: 'cotisation',
      content: [
        'Aucun frais d’adhésion à payer',
        'Cotisations entièrement subventionnées par l’État'
      ]
    },
    {
      title: 'Prise en charge des soins',
      figure: 'main-soin',
      content: [
        'Accès gratuit aux soins couverts par l’AMU dans les postes et centres de santé',
        'Participation de 20 % (ticket modérateur) au niveau des EPS',
        'Possibilité d’exonération temporaire du ticket modérateur'
      ]
    },
    {
      title: 'Soins soumis à autorisation',
      figure: 'accord',
      content: [
        'Certaines prestations spécialisées hors paquet AMU',
        'Prise en charge conditionnée à l’accord préalable de la SEN-CSU'
      ]
    }
  ];

}
