import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FigureGratuiteComponent, NomFigure } from '../shared/figure-gratuite/figure-gratuite';

interface DialyseItem {
  title: string;
  /** Figure affichée en tête de carte. */
  figure: NomFigure;
  content: string[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-dialyse',
  standalone: true,
  imports: [CommonModule, FigureGratuiteComponent],
  templateUrl: './dialyse.html',
})
export class DialyseComponent {

  dialyseData: DialyseItem[] = [
    {
      title: "Éligibilité",
      figure: 'rein',
      content: [
        "Être sénégalais et souffrir d’insuffisance rénale chronique",
        "Prescription obligatoire d’un néphrologue"
      ]
    },
    {
      title: "Prise en charge gratuite",
      figure: 'main-soin',
      content: [
        "Séances d’hémodialyse totalement gratuites",
        "Possibilité de dialyse péritonéale gratuitement",
      ]
    },
    {
      title: "Prise en charge en structures privées",
      figure: 'hopital',
      content: [
        "Séances d’hémodialyse à tarif réduit dans les cliniques privées",
        "Valable uniquement dans les structures privées conventionnées CSU",
        "Selon la disponibilité des places"
      ]
    },
    {
      title: "Procédure d’accès",
      figure: 'procedure',
      content: [
        "S’inscrire sur la liste d’attente d’un centre de dialyse public",
        "Suivre la pyramide sanitaire et les orientations des spécialistes"
      ]
    },
    {
      title: "Actes gratuits en structure publique",
      figure: 'kit-medical',
      content: [
        "Séance d’hémodialyse",
        "Kit d’hémodialyse ou kit de dialyse péritonéale"
      ]
    }
  ];
}
