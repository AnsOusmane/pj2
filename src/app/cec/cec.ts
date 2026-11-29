import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-cec',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class CecComponent {
  readonly program: AssistanceProgram = {
    title: 'Carte d’Égalité',
    highlight: 'des Chances',
    lead: 'Un régime de couverture maladie non contributif institué par l’État pour garantir l’accès équitable aux soins de santé des détenteurs de la Carte d’Égalité des Chances et des bénéficiaires du Programme National de Bourses de Sécurité Familiale.',
    icon: 'card',
    facts: [
      { value: '0 FCFA', label: 'Adhésion prise en charge par l’État' },
      { value: 'Automatique', label: 'Enrôlement à la CSU' },
      { value: 'Gratuit', label: 'Soins AMU en postes et centres de santé' },
    ],
    sections: [
      {
        title: 'Cadre juridique',
        icon: 'scale',
        tone: 'slate',
        bullet: 'dot',
        items: [
          'Décret n°2023-848 instituant le régime de couverture non contributif',
          'Destiné aux bénéficiaires du PNBSF et aux détenteurs de la CEC',
        ],
      },
      {
        title: 'Enregistrement et immatriculation',
        icon: 'clipboard',
        tone: 'sky',
        items: [
          'Enrôlement automatique à la CSU',
          'Basé sur les bases de données de la DGPSN et de la DGAS',
        ],
      },
      {
        title: 'Adhésion et cotisation',
        icon: 'cash',
        tone: 'teal',
        items: [
          'Frais d’adhésion entièrement pris en charge par l’État',
          'Aucune contribution financière demandée aux bénéficiaires',
        ],
      },
      {
        title: 'Prise en charge des soins',
        icon: 'shield',
        tone: 'green',
        items: [
          'Gratuité des soins AMU dans les postes et centres de santé',
          'Ticket modérateur de 20 % au niveau des EPS',
          'Possibilité d’exonération du ticket modérateur pendant 3 mois',
        ],
      },
      {
        title: 'Prestations soumises à accord préalable',
        icon: 'lock',
        tone: 'amber',
        bullet: 'dot',
        items: [
          'IRM, appareillages, prothèses, orthèses et lunettes',
          'Actes opératoires hors césarienne',
          'Accord préalable requis de la SEN-CSU',
        ],
      },
    ],
  };
}
