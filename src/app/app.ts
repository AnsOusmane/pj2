import { ChangeDetectionStrategy, ChangeDetectorRef, Component, signal, Inject, NgZone, PLATFORM_ID, AfterViewInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterOutlet, Router, ActivatedRoute, NavigationEnd, NavigationCancel, NavigationError } from '@angular/router';
import { filter, map, take } from 'rxjs/operators';

// Composants
import { HeaderComponent } from './header/header';
import { AboutTimelineComponent } from './about-timeline/about-timeline';
import { DonationComponent } from './donation/donation';
import { OrganigrammeComponent } from './organigramme/organigramme';
import { MissionsvisionComponent } from './missionsvision/missionsvision';
import { Footer } from './footer/footer';
import { ScrollTopComponent } from './core/scroll-top/scroll-top';
import { SearchComponent } from './core/search/search';
import { ChatComponent } from './core/chat/chat';
import { ConsentBannerComponent } from './consent-banner/consent-banner';
import { ModalCloseComponent } from './shared/modal-close/modal-close';
import { EnRedactionComponent } from './shared/en-redaction/en-redaction';
import { environment } from '../environments/environment';
import { SeoService } from './services/seo.service';

// Reprises si une route n'a pas de title / data.description.
const DEFAULT_TITLE = 'Sen-CSU — Couverture Sanitaire Universelle du Sénégal';
const DEFAULT_DESCRIPTION = "Agence de la Couverture Sanitaire Universelle du Sénégal : programmes de santé, marchés publics, actualités et services aux citoyens.";

/** Fait disparaître en fondu l'écran de chargement statique de index.html. */
function hideSplash(): void {
  const splash = document.getElementById('app-splash');
  if (!splash) return;
  splash.classList.add('is-hidden');
  setTimeout(() => splash.remove(), 300);
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    AboutTimelineComponent,
    DonationComponent,
    OrganigrammeComponent,
    MissionsvisionComponent,
    Footer,
    ScrollTopComponent,
    SearchComponent,
    ChatComponent,
    ConsentBannerComponent,
    ModalCloseComponent,
    EnRedactionComponent,
  ],
  templateUrl: './app.html',
})
export class App implements AfterViewInit {

  showNewYearWish = signal(false);

  /** Widget chatbot : en pause en prod (voir environment.prod.ts). */
  readonly chatbotEnabled = environment.chatbotEnabled;

  showAbout = signal(false);
  showDonation = signal(false);
  showOrganigramme = signal(false);
  showMissionsvision = signal(false);
  /** Modale « Appels d'offres bientôt disponible » (affichée en prod, cf. environment). */
  showAppelsOffreInfo = signal(false);
  /** Modale générique « en rédaction » (Publications, Espace média pas encore en prod). */
  showPageEnRedaction = signal(false);
  /** Titre affiché dans cette modale (nom de la section cliquée). */
  pageEnRedactionTitre = signal('Page en rédaction');

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private seo: SeoService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    // Référencement par route : meta description, URL canonique, aperçu de
    // partage, noindex (le <title>, lui, est géré nativement par Angular Router
    // via la propriété `title` de chaque Route). Tourne aussi au pré-rendu.
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        map((event) => {
          let route = this.activatedRoute.snapshot;
          while (route.firstChild) route = route.firstChild;
          return { route, url: event.urlAfterRedirects };
        })
      )
      .subscribe(({ route, url }) => {
        this.seo.update({
          title: route.title ?? DEFAULT_TITLE,
          description: route.data['description'] || DEFAULT_DESCRIPTION,
          path: url,
          noindex: !!route.data['noindex'],
        });
        this.cdr.markForCheck();
      });

    // ÉCRAN DE CHARGEMENT (#app-splash, dans index.html) : affiché dès la
    // réception du HTML, retiré dès que la 1re page est prête — sans délai fixe.
    if (isPlatformBrowser(this.platformId)) {
      this.router.events
        .pipe(
          filter((e) => e instanceof NavigationEnd || e instanceof NavigationCancel || e instanceof NavigationError),
          take(1)
        )
        .subscribe(() => requestAnimationFrame(hideSplash));
    }
  }

  ngAfterViewInit() {
    if (!isPlatformBrowser(this.platformId)) return;

    /* VOEUX NOUVEL AN */
    const alreadyShown = localStorage.getItem('newYear2026Shown');

    if (!alreadyShown) {
      this.showNewYearWish.set(true);

      // Hors zone Angular : un minuteur de 4,5 s dans la zone retarde d'autant
      // la fin de l'hydratation de la page pré-rendue (cf. header.ts).
      this.ngZone.runOutsideAngular(() =>
        setTimeout(() => this.ngZone.run(() => {
          this.showNewYearWish.set(false);
          localStorage.setItem('newYear2026Shown', 'true');
        }), 4500)
      );
    }
  }

  // Masque l'en-tête (navbar fixe) sur la page maintenance
  get hideHeader(): boolean {
    return this.router.url.split('?')[0].startsWith('/maintenance');
  }

  openAbout() { this.showAbout.set(true); }
  openDonation() { this.showDonation.set(true); }
  openOrganigramme() { this.showOrganigramme.set(true); }
  closeOrganigramme() { this.showOrganigramme.set(false); }
  openMissionsvision() { this.showMissionsvision.set(true); }
  closeMissionsvision() { this.showMissionsvision.set(false); }
  openAppelsOffreInfo() { this.showAppelsOffreInfo.set(true); }
  closeAppelsOffreInfo() { this.showAppelsOffreInfo.set(false); }
  openPageEnRedaction(titre?: string) {
    this.pageEnRedactionTitre.set(titre || 'Page en rédaction');
    this.showPageEnRedaction.set(true);
  }
  closePageEnRedaction() { this.showPageEnRedaction.set(false); }
  goHome() { this.router.navigate(['/']); }
}

