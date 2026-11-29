import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-cesarienne',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class CesarienneComponent {
  readonly program: AssistanceProgram = {
    title: 'Gratuité de la',
    highlight: 'césarienne',
    lead: 'Une politique nationale garantissant la prise en charge complète des césariennes pour toutes les femmes enceintes nécessitant une intervention, afin d’assurer la protection de la mère et du nouveau-né.',
    icon: 'heart',
    facts: [
      { value: '100 % gratuit', label: 'Acte opératoire, bilan et kit' },
      { value: 'Jusqu’à 5 jours', label: 'De séjour hospitalier pris en charge' },
      { value: 'Tout le pays', label: 'Hôpitaux publics et centres habilités' },
    ],
    sections: [
      {
        title: 'Éligibilité',
        icon: 'users',
        tone: 'green',
        items: [
          'Toute femme sénégalaise en état de grossesse',
          'Cas nécessitant une césarienne : obligatoire, de nécessité ou de prudence',
        ],
      },
      {
        title: 'Structures concernées',
        icon: 'building',
        tone: 'sky',
        bullet: 'dot',
        items: [
          'Tous les hôpitaux publics du pays',
          'Centres de santé habilités',
          'SONU (Soins Obstétricaux & Néonataux d’Urgence)',
          'Centres de santé avec bloc opératoire',
          'Structures publiques assurant des soins obstétricaux néonataux d’urgence',
        ],
      },
      {
        title: 'Prise en charge gratuite',
        icon: 'shield',
        tone: 'teal',
        items: [
          'Acte opératoire de la césarienne',
          'Bilan pré-opératoire',
          'Kit de médicaments et consommables liés à l’acte',
          'Séjour hospitalier jusqu’à 5 jours',
          'Médicaments & produits nécessaires à une éventuelle réanimation',
          'Bilan médical lié à la réanimation',
        ],
      },
    ],
  };
}
