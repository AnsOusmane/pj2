import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AssistancePageComponent, AssistanceProgram } from '../shared/assistance-page/assistance-page';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-dialyse',
  standalone: true,
  imports: [AssistancePageComponent],
  template: `<app-assistance-page [program]="program" />`,
})
export class DialyseComponent {
  readonly program: AssistanceProgram = {
    title: 'Gratuité de la',
    highlight: 'dialyse',
    lead: 'Un programme national garantissant la prise en charge gratuite de tout patient sénégalais souffrant d’une insuffisance rénale chronique, sur prescription d’un néphrologue.',
    icon: 'beaker',
    facts: [
      { value: 'Gratuit', label: 'Séances en structure publique' },
      { value: 'Tarif réduit', label: 'En clinique privée conventionnée CSU' },
      { value: 'Sur prescription', label: 'D’un néphrologue' },
    ],
    sections: [
      {
        title: 'Éligibilité',
        icon: 'users',
        tone: 'green',
        items: [
          'Être sénégalais et souffrir d’insuffisance rénale chronique',
          'Prescription obligatoire d’un néphrologue',
        ],
      },
      {
        title: 'Prise en charge gratuite',
        icon: 'shield',
        tone: 'teal',
        items: [
          'Séances d’hémodialyse totalement gratuites',
          'Possibilité de dialyse péritonéale gratuitement',
        ],
      },
      {
        title: 'Actes gratuits en structure publique',
        icon: 'heart',
        tone: 'green',
        items: [
          'Séance d’hémodialyse',
          'Kit d’hémodialyse ou kit de dialyse péritonéale',
        ],
      },
      {
        title: 'Prise en charge en structures privées',
        icon: 'building',
        tone: 'sky',
        bullet: 'dot',
        items: [
          'Séances d’hémodialyse à tarif réduit dans les cliniques privées',
          'Valable uniquement dans les structures privées conventionnées CSU',
          'Selon la disponibilité des places',
        ],
      },
      {
        title: 'Procédure d’accès',
        icon: 'clipboard',
        tone: 'amber',
        bullet: 'step',
        items: [
          'S’inscrire sur la liste d’attente d’un centre de dialyse public',
          'Suivre la pyramide sanitaire et les orientations des spécialistes',
        ],
      },
    ],
  };
}
