import { ChangeDetectionStrategy, ChangeDetectorRef, Component, EventEmitter, Output, AfterViewInit, Inject, NgZone, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { NavigationEnd } from '@angular/router';
import { SearchService } from '../core/search/search.service';
import { environment } from '../../environments/environment';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.html',
  styleUrls: ['./header.css']
})
export class HeaderComponent implements AfterViewInit {

  isMenuOpen = false;
  isBrowser = false;

  @Output() openAboutTimeline = new EventEmitter<void>();
  @Output() openAbout = new EventEmitter<void>();
  @Output() openDonation = new EventEmitter<void>();
  @Output() openOrganigramme = new EventEmitter<void>();
  @Output() openMissionsvision = new EventEmitter<void>();
  @Output() goHome = new EventEmitter<void>();
  /** Prod : la section Appels d'offres est en pause → on ouvre une modale d'info. */
  @Output() openAppelsOffreInfo = new EventEmitter<void>();
  /** Publications / Espace média pas encore en prod → modale « en rédaction » avec ce titre. */
  @Output() openPageEnRedaction = new EventEmitter<string>();

  /** Section Appels d'offres publiée ou non (sinon : modale d'info). */
  readonly appelsOffreEnabled = environment.appelsOffreEnabled;

  bannerImages: string[] = [
    'assets/pub/1.png',
    'assets/pub/2.png',
    'assets/pub/3.png',
    'assets/pub/4.png',
  ];

  bannerLinks: string[] = [
    '/maintenance',
    '/maintenance',
    '/maintenance',
    '/maintenance',
  ];

  bannerIndex: number = 0;
  imageOpacity: number = 1;
  bannerInterval: any;

  partnerImages: string[] = [
    'assets/mincarou/1.webp',
    'assets/mincarou/2.webp',
    'assets/mincarou/3.png',
    'assets/mincarou/4.webp',
    'assets/mincarou/5.webp',
  ];

  partnerIndex: number = 0;
  partnerOpacity: number = 1;
  partnerInterval: any;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
    private searchService: SearchService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    this.router.events.subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.closeAllMenus();
      }
    });
  }

  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  /** Ouvre la palette de recherche globale. */
  openSearch() {
    this.closeMobileMenu();
    this.searchService.open();
  }

  // PUB
  nextBanner() {
    this.imageOpacity = 0;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.bannerIndex = (this.bannerIndex + 1) % this.bannerImages.length;
      this.imageOpacity = 1;
      this.cdr.markForCheck();
    }, 200);
  }

  previousBanner() {
    this.imageOpacity = 0;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.bannerIndex = (this.bannerIndex - 1 + this.bannerImages.length) % this.bannerImages.length;
      this.imageOpacity = 1;
      this.cdr.markForCheck();
    }, 200);
  }

  // NB (pré-rendu + hydratation) : les intervalles tournent HORS de la zone
  // Angular. Un setInterval dans la zone empêche l'application de devenir
  // « stable » pour toujours ; or l'hydratation attend cette stabilité pour
  // finaliser (nettoyage du HTML pré-rendu, rejeu des clics faits avant le
  // chargement du JS). Chaque « tick » repasse dans la zone pour l'affichage.
  startBannerAuto() {
    this.bannerInterval = this.ngZone.runOutsideAngular(() =>
      setInterval(() => this.ngZone.run(() => this.nextBanner()), 18000)
    );
  }

  // Partenaires
  nextPartner() {
    this.partnerOpacity = 0;
    this.cdr.markForCheck();
    setTimeout(() => {
      this.partnerIndex = (this.partnerIndex + 1) % this.partnerImages.length;
      this.partnerOpacity = 1;
      this.cdr.markForCheck();
    }, 200);
  }

  startPartnerAuto() {
    this.partnerInterval = this.ngZone.runOutsideAngular(() =>
      setInterval(() => this.ngZone.run(() => this.nextPartner()), 2500)
    );
  }

  ngAfterViewInit() {
    if (!this.isBrowser) return;
    this.startBannerAuto();
    this.startPartnerAuto();
  }

  // ────────────────────────────────────────────────
  //  GESTION DES MENUS MOBILES (seule partie modifiée)
  // ────────────────────────────────────────────────

  mobileDropdown = {
    sen: false,
    publications: false,     // ← AJOUTÉ pour le sous-menu Publications
    assurance: false,
    assistance: false,
    media: false,
    contact: false
  };

  toggleMobileDropdown(menu: 'sen' | 'publications' | 'assurance' | 'assistance' | 'media' | 'contact') {
    const wasOpen = this.mobileDropdown[menu];

    if (menu === 'publications') {
      // On toggle seulement le sous-menu (SEN doit rester ouvert)
      this.mobileDropdown.publications = !wasOpen;
    }
    else if (menu === 'sen') {
      // Quand on touche SEN → on toggle SEN
      this.mobileDropdown.sen = !wasOpen;
      // Si on ferme SEN, on ferme aussi Publications
      if (!this.mobileDropdown.sen) {
        this.mobileDropdown.publications = false;
      }
    }
    else {
      // Pour tous les autres menus de niveau 1 → on ferme tout, puis on bascule
      // l'état du menu cliqué (un 2ᵉ clic le referme au lieu de le rouvrir).
      Object.keys(this.mobileDropdown).forEach(key => {
        this.mobileDropdown[key as keyof typeof this.mobileDropdown] = false;
      });
      this.mobileDropdown[menu] = !wasOpen;
    }
  }

  closeMobileMenu() {
    this.isMenuOpen = false;
    this.mobileDropdown = {
      sen: false,
      publications: false,
      assurance: false,
      assistance: false,
      media: false,
      contact: false
    };
  }

  closeAllMenus() {
    this.isMenuOpen = false;
    this.mobileDropdown = {
      sen: false,
      publications: false,
      assurance: false,
      assistance: false,
      media: false,
      contact: false
    };
  }

  // ────────────────────────────────────────────────
  //  Navigation (inchangée)
  // ────────────────────────────────────────────────

  onAboutClick() { this.openAboutTimeline.emit(); }
  showOrganigrammeClick() { this.openOrganigramme.emit(); }
  onMissionsvisionClick() { this.openMissionsvision.emit(); }
  GoHomeClick() { this.goHome.emit(); }

  goToMedia() { this.router.navigate(['/media']); }
  goToBankImg() { this.router.navigate(['/banque-images']); }
  goToComuPresse() { this.router.navigate(['/communiques-presse']); }
  goToRapports() { this.router.navigate(['/rapports-officiels']); }
  goToGuide() { this.router.navigate(['/guide']); }
  goToDecret() { this.router.navigate(['/decrets']); }
  goToManuel() { this.router.navigate(['/manuel-d-audit']); }
  goToContact() { this.router.navigate(['/contact']); }
  goToSr() { this.router.navigate(['/nos-services-regionaux']); }
  goToZero5ans() { this.router.navigate(['/zero-cinq-ans']); }
  goToPlanSesame() { this.router.navigate(['/plan-sesame']); }
  goToDialyse() { this.router.navigate(['/dialyse']); }
  goToCesarienne() { this.router.navigate(['/cesarienne']); }
  goToAssuranceMaladie() { this.router.navigate(['/assurance-maladie']); }
  // Section « Appels d'offres » temporairement en cours d'édition → redirige vers la page maintenance
  goToAppelsOffre() { this.router.navigate(['/maintenance']); }

  /**
   * Entrée « Appels d'offres » : accessible en local (vraie page publique),
   * en pause en prod (ouvre une modale « bientôt disponible » — cf. environment).
   */
  goToAppelsOffreSection() {
    this.closeMobileMenu();
    if (environment.appelsOffreEnabled) {
      this.router.navigate(['/appels-offre']);
    } else {
      this.openAppelsOffreInfo.emit();
    }
  }
  goToCarriere() { this.router.navigate(['/carriere']); }
  goToAdmin() { this.router.navigate(['/admin']); }
  goToActualites() { this.router.navigate(['pages/actualites']); }
  goToCEC() { this.router.navigate(['/cec']); }
  goToPNBSF() { this.router.navigate(['/pnbsf']); }
  goToReclamation() { this.router.navigate(['/reclamation-form']); }

  goToCSU() {
    this.router.navigate(['/assurance-maladie'], { queryParams: { type: 'poste' } });
  }

  goToCSUEleve() {
    this.router.navigate(['/assurance-maladie'], { queryParams: { type: 'eleve' } });
  }

  goToCSUDaara() {
    this.router.navigate(['/assurance-maladie'], { queryParams: { type: 'daara' } });
  }

  goToMaintenance() {
    this.router.navigate(['/maintenance']);
  }

  isVisible = false;
  isPinned = false;
  private hoverTimeout: any = null;

  toggleSocials() {
    this.isPinned = !this.isPinned;
    this.isVisible = this.isPinned;
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = null;
    }
  }

  onMouseEnter() {
    if (this.hoverTimeout) {
      clearTimeout(this.hoverTimeout);
      this.hoverTimeout = null;
    }
    if (!this.isPinned) {
      this.isVisible = true;
    }
  }

  onMouseLeave() {
    if (!this.isPinned) {
      this.hoverTimeout = setTimeout(() => {
        this.isVisible = false;
        this.cdr.markForCheck();
      }, 2000);
    }
  }
}