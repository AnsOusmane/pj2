import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Bouton « Fermer » unique pour toutes les modales du site.
 * S'applique sur un <button> placé dans un conteneur `relative` :
 *   <button appModalClose (click)="fermer()"></button>
 * Positionné en haut à droite du conteneur ; garder le contenu défilant
 * dans un enfant pour que le bouton reste visible au défilement.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'button[appModalClose]',
  standalone: true,
  host: {
    type: 'button',
    'aria-label': 'Fermer',
    class: `absolute top-3 right-3 z-20 w-10 h-10 rounded-full flex items-center justify-center
            bg-white/95 text-gray-600 shadow-md ring-1 ring-black/10
            hover:bg-green-600 hover:text-white hover:ring-green-600
            focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600
            transition-colors duration-200`,
  },
  template: `
    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"
         stroke-width="2.5" stroke-linecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6 6 18"/>
    </svg>
  `,
})
export class ModalCloseComponent {}
