import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-pnbsf',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class PnbsfComponent {
  readonly program: AssistanceProgram = {
    title: 'Bénéficiaires du',
    highlight: 'PNBSF',
    lead: 'Le Programme National de Bourses de Sécurité Familiale (PNBSF) permet aux ménages les plus vulnérables de bénéficier d’une couverture maladie non contributive, financée intégralement par l’État, dans le cadre de la Couverture Sanitaire Universelle.',
    icon: 'home',
    facts: [
      { value: '0 FCFA', label: 'De frais d’adhésion' },
      { value: 'Automatique', label: 'Immatriculation à la CSU' },
      { value: 'Gratuit', label: 'Soins AMU en postes et centres de santé' },
    ],
    sections: [
      {
        title: 'Bénéficiaires du PNBSF',
        icon: 'users',
        tone: 'green',
        items: [
          'Ménages identifiés comme vulnérables par l’État',
          'Inscrits dans la base nationale du Programme de Bourses de Sécurité Familiale',
        ],
      },
      {
        title: 'Enrôlement à la CSU',
        icon: 'clipboard',
        tone: 'sky',
        items: [
          'Immatriculation automatique à la Couverture Sanitaire Universelle',
          'Basée sur les données officielles de la DGPSN',
        ],
      },
      {
        title: 'Adhésion et cotisation',
        icon: 'cash',
        tone: 'teal',
        items: [
          'Aucun frais d’adhésion à payer',
          'Cotisations entièrement subventionnées par l’État',
        ],
      },
      {
        title: 'Prise en charge des soins',
        icon: 'shield',
        tone: 'green',
        items: [
          'Accès gratuit aux soins couverts par l’AMU dans les postes et centres de santé',
          'Participation de 20 % (ticket modérateur) au niveau des EPS',
          'Possibilité d’exonération temporaire du ticket modérateur',
        ],
      },
      {
        title: 'Soins soumis à autorisation',
        icon: 'lock',
        tone: 'amber',
        bullet: 'dot',
        items: [
          'Certaines prestations spécialisées hors paquet AMU',
          'Prise en charge conditionnée à l’accord préalable de la SEN-CSU',
        ],
      },
    ],
  };
}
