import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-zero-cinq-ans',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class ZeroCinqAnsComponent {
  readonly program: AssistanceProgram = {
    title: 'Gratuité des soins',
    highlight: '0 à 5 ans',
    lead: 'Un programme national qui garantit l’accès gratuit et prioritaire aux soins essentiels pour tous les enfants sénégalais de moins de 5 ans.',
    icon: 'heart',
    facts: [
      { value: '0 – 5 ans', label: 'Tous les enfants sénégalais' },
      { value: 'Gratuit', label: 'Consultations, vaccins et médicaments génériques' },
      { value: '3 niveaux', label: 'Poste, centre de santé et hôpital' },
    ],
    sectionsTitle: 'Ce qui est pris en charge, par niveau de soins',
    sections: [
      {
        title: 'Poste de santé',
        icon: 'home',
        tone: 'green',
        image: 'assets/postetouba.jfif',
        imageAlt: 'Poste de santé',
        items: [
          'Tickets de consultation gratuits',
          'Médicaments génériques (Initiative de Bamako)',
          'Tickets de vaccination',
        ],
      },
      {
        title: 'Centre de santé',
        icon: 'building',
        tone: 'teal',
        image: 'assets/centresante.webp',
        imageAlt: 'Centre de santé',
        items: [
          'Tickets de consultation gratuits',
          'Médicaments génériques',
          'Tickets de vaccination',
          'Frais d’hospitalisation',
        ],
      },
      {
        title: 'Hôpital',
        icon: 'shield',
        tone: 'sky',
        image: 'assets/hopital.webp',
        imageAlt: 'Hôpital',
        items: [
          'Consultation en urgence gratuite',
          'Consultation gratuite pour cas référés',
        ],
      },
    ],
  };
}
