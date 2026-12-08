import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/**
 * Bloc « section en cours de rédaction » — même rendu partout
 * (modales Page en rédaction / Appels d'offres / Organigramme, page /maintenance).
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-en-redaction',
  standalone: true,
  host: { class: 'block' },
  template: `
    <div class="flex flex-col items-center text-center px-6 py-8 sm:px-10 sm:py-10 font-exo2">
      <div class="w-14 h-14 mb-4 sm:w-16 sm:h-16 sm:mb-5 rounded-2xl bg-green-50 ring-1 ring-green-600/15
                  flex items-center justify-center text-green-600">
        @if (icone() === 'maintenance') {
          <svg class="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M21.75 6.75a4.5 4.5 0 0 1-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 1 1-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 0 1 6.336-4.486l-3.276 3.276a3.004 3.004 0 0 0 2.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852Z"/>
          </svg>
        } @else {
          <svg class="w-7 h-7 sm:w-8 sm:h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor"
               stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"/>
          </svg>
        }
      </div>

      <h2 class="text-xl sm:text-2xl font-bold text-green-700 mb-2">{{ titre() }}</h2>

      <p class="text-sm sm:text-base text-gray-600 leading-relaxed max-w-sm">{{ message() }}</p>

      <!-- Contenu complémentaire optionnel (ex. liens de l'app mobile sur /maintenance) -->
      <ng-content />

      @if (actionLabel()) {
        <button type="button" (click)="action.emit()"
                class="mt-6 sm:mt-7 px-5 py-2 sm:px-6 sm:py-2.5 text-sm sm:text-base rounded-full bg-green-600 text-white font-semibold
                       hover:bg-green-700 focus:outline-none focus-visible:ring-2
                       focus-visible:ring-green-600 focus-visible:ring-offset-2 transition-colors">
          {{ actionLabel() }}
        </button>
      }
    </div>
  `,
})
export class EnRedactionComponent {
  readonly titre = input('Page en rédaction');
  readonly message = input(
    'Cette section est en cours de rédaction et sera bientôt disponible. Merci de votre patience.'
  );
  /** Libellé du bouton principal ; chaîne vide = pas de bouton. */
  readonly actionLabel = input("J'ai compris");
  readonly icone = input<'redaction' | 'maintenance'>('redaction');
  readonly action = output<void>();
}
