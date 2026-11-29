import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-plan-sesame',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class PlanSesameComponent {
  readonly program: AssistanceProgram = {
    title: 'Plan Sésame',
    lead: 'Gratuité des soins pour les personnes âgées de 60 ans et plus : un dispositif national garantissant une prise en charge totale ou partielle des soins pour les personnes âgées, dans le respect de la pyramide sanitaire.',
    icon: 'users',
    facts: [
      { value: '60 ans et +', label: 'De nationalité sénégalaise' },
      { value: 'Gratuit', label: 'Consultations, médicaments, hospitalisations' },
      { value: 'Complémentaire', label: 'Si déjà couvert par l’IPRES / le FNR' },
    ],
    sections: [
      {
        title: 'Conditions d’éligibilité',
        icon: 'users',
        tone: 'green',
        items: [
          'Être âgé de 60 ans ou plus',
          'Être de nationalité sénégalaise',
          'Avoir une carte d’identité numérisée',
          'Respecter la pyramide sanitaire',
        ],
      },
      {
        title: 'Structures concernées',
        icon: 'building',
        tone: 'sky',
        bullet: 'dot',
        items: [
          'Postes de santé (1ère intention)',
          'Centres de santé',
          'Hôpitaux de niveau 1, 2 et 3 sur référence',
          'Établissements publics non hospitaliers',
        ],
      },
      {
        title: 'Soins gratuits',
        icon: 'shield',
        tone: 'teal',
        items: [
          'Consultations',
          'Médicaments essentiels',
          'Examens complémentaires',
          'Actes médico-chirurgicaux',
          'Hospitalisations',
        ],
      },
      {
        title: 'Particularités de prise en charge',
        icon: 'info',
        tone: 'amber',
        bullet: 'dot',
        items: [
          '100% de prise en charge pour PAF',
          'Complémentaire si déjà IPRES / FNR',
          'Respect du système de référence',
        ],
      },
      {
        title: 'Actes exclus',
        icon: 'ban',
        tone: 'rose',
        bullet: 'cross',
        items: [
          'Prothèses (dentaires, hanches, etc.)',
          'Pacemakers',
          'Chirurgie esthétique',
          'IRM et Scanners (hors urgences)',
          'Soins non essentiels',
        ],
      },
    ],
  };
}
