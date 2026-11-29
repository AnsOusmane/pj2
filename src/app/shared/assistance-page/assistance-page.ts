import {
  ChangeDetectionStrategy, Component, ElementRef, afterNextRender, computed, input, viewChild,
} from '@angular/core';
import { NgClass } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

/**
 * Gabarit commun des pages « Assistance médicale »
 * (0-5 ans, Césarienne, Dialyse, Plan Sésame, PNBSF, CEC).
 *
 * Chaque page ne fournit que ses données (AssistanceProgram) : la mise en page,
 * les icônes, la navigation entre programmes et le bloc d'aide sont communs.
 */

export type AssistanceIcon =
  | 'users' | 'shield' | 'building' | 'clipboard' | 'info' | 'ban'
  | 'scale' | 'lock' | 'cash' | 'heart' | 'card' | 'home' | 'bolt' | 'beaker' | 'clock';

/** Tonalité visuelle d'une section : couleur + style des puces. */
export type AssistanceTone = 'green' | 'teal' | 'sky' | 'amber' | 'rose' | 'slate';

export interface AssistanceSection {
  title: string;
  icon: AssistanceIcon;
  tone: AssistanceTone;
  items: string[];
  /** 'check' (inclus), 'cross' (exclu), 'step' (étapes numérotées), 'dot' (neutre). */
  bullet?: 'check' | 'cross' | 'step' | 'dot';
  /** Photo optionnelle en tête de carte. */
  image?: string;
  imageAlt?: string;
  /** La carte occupe toute la largeur de la grille. */
  wide?: boolean;
}

export interface AssistanceFact {
  value: string;
  label: string;
}

export interface AssistanceProgram {
  title: string;
  /** Partie du titre mise en valeur (affichée en vert clair). */
  highlight?: string;
  lead: string;
  icon: AssistanceIcon;
  facts: AssistanceFact[];
  sectionsTitle?: string;
  sections: AssistanceSection[];
}

const ICONS: Record<AssistanceIcon, string> = {
  users: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  shield: 'M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z',
  building: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01',
  info: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  ban: 'M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636',
  scale: 'M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3',
  lock: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  cash: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  heart: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z',
  card: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  home: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
  bolt: 'M13 10V3L4 14h7v7l9-11h-7z',
  beaker: 'M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z',
  clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
};

/** Classes Tailwind par tonalité (chaînes statiques pour que Tailwind les détecte). */
const TONES: Record<AssistanceTone, { badge: string; bar: string; bullet: string }> = {
  green: { badge: 'bg-green-50 text-green-700 ring-green-600/15', bar: 'bg-green-600', bullet: 'bg-green-100 text-green-700' },
  teal:  { badge: 'bg-teal-50 text-teal-700 ring-teal-600/15',   bar: 'bg-teal-600',  bullet: 'bg-teal-100 text-teal-700' },
  sky:   { badge: 'bg-sky-50 text-sky-700 ring-sky-600/15',       bar: 'bg-sky-600',   bullet: 'bg-sky-100 text-sky-700' },
  amber: { badge: 'bg-amber-50 text-amber-700 ring-amber-600/15', bar: 'bg-amber-500', bullet: 'bg-amber-100 text-amber-700' },
  rose:  { badge: 'bg-rose-50 text-rose-700 ring-rose-600/15',    bar: 'bg-rose-500',  bullet: 'bg-rose-100 text-rose-700' },
  slate: { badge: 'bg-slate-100 text-slate-700 ring-slate-600/15', bar: 'bg-slate-500', bullet: 'bg-slate-200 text-slate-700' },
};

export const ASSISTANCE_PROGRAMS = [
  { label: '0 à 5 ans', link: '/zero-cinq-ans' },
  { label: 'Césarienne', link: '/cesarienne' },
  { label: 'Dialyse', link: '/dialyse' },
  { label: 'Plan Sésame', link: '/plan-sesame' },
  { label: 'PNBSF', link: '/pnbsf' },
  { label: 'Carte d’Égalité des Chances', link: '/cec' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-assistance-page',
  standalone: true,
  imports: [NgClass, RouterLink, RouterLinkActive],
  templateUrl: './assistance-page.html',
  styleUrl: './assistance-page.css',
})
export class AssistancePageComponent {
  readonly program = input.required<AssistanceProgram>();
  private readonly tabs = viewChild<ElementRef<HTMLElement>>('tabs');

  constructor() {
    // Sur mobile, la barre d'onglets défile : on amène l'onglet actif à l'écran
    // (scrollLeft uniquement, pour ne pas faire défiler la page verticalement).
    afterNextRender(() => {
      requestAnimationFrame(() => {
        const nav = this.tabs()?.nativeElement;
        const active = nav?.querySelector<HTMLElement>(`a[href="${location.pathname}"]`);
        if (nav && active) {
          nav.scrollLeft = active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
        }
      });
    });
  }

  readonly programs = ASSISTANCE_PROGRAMS;
  readonly hasImages = computed(() => this.program().sections.some(s => !!s.image));

  /** Pleine largeur si demandé, ou pour la dernière carte d'une grille 2 colonnes impaire. */
  isWide(s: AssistanceSection, last: boolean): boolean {
    if (s.wide) return true;
    const p = this.program();
    return last && !this.hasImages() && p.sections.length % 2 === 1;
  }

  icon(name: AssistanceIcon): string {
    return ICONS[name];
  }

  tone(t: AssistanceTone) {
    return TONES[t];
  }

  check = 'M5 13l4 4L19 7';
  cross = 'M6 18L18 6M6 6l12 12';
  arrow = 'M14 5l7 7m0 0l-7 7m7-7H3';
  chevron = 'M9 5l7 7-7 7';
  pin = 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z';
  chat = 'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z';
  external = 'M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14';
}
