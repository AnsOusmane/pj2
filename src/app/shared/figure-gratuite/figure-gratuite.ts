import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { FIGURES_FA } from './figures-fa';

export type NomFigure = 'rein' | keyof typeof FIGURES_FA;

/**
 * Bandeau illustré en tête des cartes des pages Assistance médicale
 * (Dialyse, Césarienne, Plan Sésame, PNBSF, CEC) : fond blanc + grande figure verte.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-figure-gratuite',
  standalone: true,
  host: { class: 'block' },
  template: `
    <div class="h-36 sm:h-40 lg:h-44 bg-white flex items-center justify-center text-csu-fonce" aria-hidden="true">
      @if (nom() === 'rein') {
        <!-- Reins dessinés sur mesure (pas d'équivalent dans Font Awesome Free) -->
        <svg class="h-28 sm:h-32 lg:h-36 w-auto" viewBox="0 0 120 120" fill="none">
          <defs>
            <clipPath [attr.id]="clipId">
              <path [attr.d]="reinGauche" />
              <path [attr.d]="reinDroit" />
            </clipPath>
          </defs>
          <path [attr.d]="reinGauche" fill="currentColor" />
          <path [attr.d]="reinDroit" fill="currentColor" />
          <!-- Calices (traits blancs) -->
          <path stroke="#fff" stroke-width="4.5" stroke-linecap="round"
                d="M15 32c9 0 15 7 18 17M14 54h20M15 76c9 0 15-7 18-17M105 32c-9 0-15 7-18 17M106 54H86M105 76c-9 0-15-7-18-17" />
          <!-- Vaisseaux et uretère : liseré blanc là où ils passent sur les reins -->
          <g stroke-linecap="round" stroke-linejoin="round">
            <path [attr.d]="vaisseaux" stroke="#fff" stroke-width="10" [attr.clip-path]="'url(#' + clipId + ')'" />
            <path [attr.d]="vaisseaux" stroke="currentColor" stroke-width="4.5" />
          </g>
        </svg>
      } @else {
        <svg class="h-24 sm:h-28 lg:h-32 w-auto overflow-visible" [attr.viewBox]="figureFa().viewBox">
          <path fill="currentColor" [attr.d]="figureFa().d" />
        </svg>
      }
    </div>
  `,
})
export class FigureGratuiteComponent {
  readonly nom = input.required<NomFigure>();

  protected readonly figureFa = computed(() => {
    const nom = this.nom();
    return nom === 'rein' ? { viewBox: '0 0 0 0', d: '' } : FIGURES_FA[nom];
  });

  private static compteur = 0;
  protected readonly clipId = `rein-clip-${++FigureGratuiteComponent.compteur}`;

  protected readonly reinGauche =
    'M26 12C11 12 2 31 2 54c0 24 10 42 26 42 11 0 16-8 14-17-2-9-8-14-8-25s6-17 8-26c2-9-4-16-16-16Z';
  protected readonly reinDroit =
    'M94 12c15 0 24 19 24 42 0 24-10 42-26 42-11 0-16-8-14-17 2-9 8-14 8-25s-6-17-8-26c-2-9 4-16 16-16Z';
  protected readonly vaisseaux =
    'M56 24c0 16-5 25-20 30M64 24c0 16 5 25 20 30M36 54c14 2 24 8 24 19M84 54c-14 2-24 8-24 19M60 73v43';
}
