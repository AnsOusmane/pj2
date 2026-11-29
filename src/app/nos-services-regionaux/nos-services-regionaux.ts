import { ChangeDetectionStrategy, ChangeDetectorRef, Component, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';
import 'leaflet-routing-machine';

/**
 * leaflet-routing-machine (plugin CommonJS) s'accroche au Leaflet GLOBAL
 * (`window.L.Routing`). En build de prod (esbuild), `import * as L` est un
 * espace de noms figé qui ne voit pas `Routing` ajouté après coup : `L.Routing`
 * y est undefined. On lit donc le plugin sur le global (même instance Leaflet).
 */
function getRouting(): any {
  return (L as any).Routing ?? (globalThis as any).L?.Routing;
}

interface ServiceRegional {
  region: string;
  adresse: string;
  telephone: string;
  email: string;
  horaires: string;
  lat: number;
  lng: number;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-nos-services-regionaux',
  standalone: true,
  templateUrl: './nos-services-regionaux.html',
  styleUrls: ['./nos-services-regionaux.css'],
})
export class NosServicesRegionauxComponent implements AfterViewInit {

  map!: L.Map;
  routingControl: any;

  services: ServiceRegional[] = [
    {
      region: 'Dakar',
      adresse: 'Ouest Foire, Dakar',
      telephone: '77 762 67 48',
      email: 'sr-dakar@csu.sn',
      horaires: 'Lun–Ven : 08h–17h',
      lat: 14.7501703,
      lng: -17.4688052
    },
    { region: 'Thiès', adresse: 'Thies', telephone: '77 762 63 29', email: 'sr-thies@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 14.7910, lng: -16.9359 },
    { region: 'Diourbel', adresse: ' Diourbel', telephone: '77 762 66 14', email: 'sr-diourbel@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 14.6550, lng: -16.2333 },
    { region: 'Kaolack', adresse: 'Kaolack', telephone: '77 762 72 67', email: 'sr-kaolack@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 14.1650, lng: -16.0750 },
    { region: 'Fatick', adresse: 'Fatick', telephone: '77 762 75 99', email: 'sr-fatick@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 14.3375, lng: -16.4100 },
    { region: 'Kaffrine', adresse: 'Kaffrine', telephone: '77 762 73 28', email: 'sr-kaffrine@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 14.1050, lng: -15.5500 },
    { region: 'Louga', adresse: 'Louga', telephone: '77 762 73 52', email: 'sr-louga@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 15.6100, lng: -16.2222 },
    { region: 'Matam', adresse: 'Matam', telephone: '77 762 70 31', email: 'sr-matam@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 15.6560, lng: -13.2572 },
    { region: 'Kédougou', adresse: 'Kédougou', telephone: '77 763 02 88', email: 'sr-kedougou@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 12.5600, lng: -12.1800 },
    { region: 'Kolda', adresse: 'Kolda', telephone: '77 762 68 04', email: 'sr-kolda@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 12.8833, lng: -14.9500 },
    { region: 'Saint-Louis', adresse: 'Saint-Louis', telephone: '77 763 11 76', email: 'sr-saintlouis@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 16.0500, lng: -16.5000 },
    { region: 'Sédhiou', adresse: 'Sédhiou', telephone: '77 763 07 34', email: 'sr-sedhiou@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 12.7081, lng: -15.5569 },
    { region: 'Tambacounda', adresse: 'Tambacounda', telephone: '77 762 62 55', email: 'sr-tambacounda@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 13.7700, lng: -13.6800 },
    { region: 'Ziguinchor', adresse: 'Ziguinchor', telephone: '77 763 09 59', email: 'sr-ziguinchor@csu.sn', horaires: 'Lun–Ven : 08h–17h', lat: 12.5600, lng: -16.2800 }
  ];

  userLat: number | null = null;
  userLng: number | null = null;

  nearest: ServiceRegional | null = null;
  distanceToNearestKm: number | null = null;

  /** true si la géolocalisation a échoué / a été refusée : on propose un choix manuel. */
  geoFailed = false;
  /** true après une sélection manuelle (pas de position réelle : pas d'itinéraire tracé). */
  manualSelection = false;

  constructor(private cdr: ChangeDetectorRef) {}

  ngAfterViewInit(): void {
    this.initMap();
    this.getUser();
  }

  //--------------------------------------------------------------------
  // Initialisation carte
  //--------------------------------------------------------------------
  private initMap() {
    // Icônes par défaut de Leaflet : en build, leurs noms sont hachés et Leaflet
    // ne les retrouve plus (il demandait /marker-icon.png -> image cassée).
    // Elles sont copiées telles quelles dans assets/leaflet/ (cf. angular.json).
    L.Icon.Default.imagePath = 'assets/leaflet/';

    this.map = L.map('map').setView([14.7, -14.7], 6);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
      .addTo(this.map);
  }

  //--------------------------------------------------------------------
  // Récupération position utilisateur
  //--------------------------------------------------------------------
  private getUser() {
    if (!navigator.geolocation) {
      this.geoFailed = true;
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        this.userLat = pos.coords.latitude;
        this.userLng = pos.coords.longitude;
        this.manualSelection = false;
        this.findNearestAndRoute();
        // Le callback de géolocalisation s'exécute hors de la zone Angular
        // (zone.js ne le patche pas) : sans ceci, la carte (rendue par
        // Leaflet, hors Angular) se met à jour mais pas l'encadré « plus
        // proche » ci-dessus, qui reste figé (OnPush).
        this.cdr.markForCheck();
      },
      () => {
        // Position indisponible ou refus de permission : on ne devine plus une
        // ville au hasard (l'ancien repli sur Dakar donnait un « plus proche »
        // faux pour tout le monde ailleurs) — on demande un choix manuel.
        this.geoFailed = true;
        this.cdr.markForCheck();
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  /**
   * Choix manuel d'une région, utilisé quand la géolocalisation échoue ou
   * quand l'utilisateur veut simplement corriger une détection imprécise.
   * Pas de position réelle connue : on affiche la fiche de l'agence choisie
   * sans distance ni tracé d'itinéraire (le bouton « Voir l'itinéraire »
   * laisse Google Maps utiliser la position de l'appareil).
   */
  selectRegionManually(sr: ServiceRegional): void {
    if (this.routingControl) {
      this.map.removeControl(this.routingControl);
      this.routingControl = null;
    }
    this.nearest = sr;
    this.distanceToNearestKm = null;
    this.manualSelection = true;
    this.geoFailed = false;
    this.map?.setView([sr.lat, sr.lng], 9);

    // Le résultat (nearest-box) s'affiche en haut de page : on y ramène
    // l'utilisateur, notamment quand il vient de choisir depuis une carte
    // tout en bas de la liste « Tous nos Services Régionaux ».
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  //--------------------------------------------------------------------
  // Calcul Haversine (distance réelle en km)
  //--------------------------------------------------------------------
  private haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;

    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(lat1 * Math.PI / 180) *
      Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) ** 2;

    return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  }

  //--------------------------------------------------------------------
  // Trouver le SR le plus proche + distance + tracer itinéraire
  //--------------------------------------------------------------------
  private findNearestAndRoute() {
    let min = Infinity;
    let closest: ServiceRegional | null = null;

    for (const sr of this.services) {
      const d = this.haversine(this.userLat!, this.userLng!, sr.lat, sr.lng);

      if (d < min) {
        min = d;
        closest = sr;
      }
    }

    this.nearest = closest;
    this.distanceToNearestKm = min; // <--- distance correcte en km
    // Afficher l'agence la plus proche AVANT le tracé : si l'itinéraire échoue
    // (plugin, serveur OSRM indisponible…), la localisation reste utilisable.
    this.cdr.markForCheck();

    if (closest) {
      try {
        this.drawRealItinerary();
      } catch (err) {
        console.warn('Itinéraire indisponible :', err);
      }
    }
  }

  //--------------------------------------------------------------------
  // Itinéraire OSRM
  //--------------------------------------------------------------------
private drawRealItinerary() {
  if (!this.userLat || !this.userLng || !this.nearest) return;

  const Routing = getRouting();
  if (!Routing) {
    console.warn('leaflet-routing-machine non chargé : itinéraire non tracé.');
    return;
  }

  if (this.routingControl) {
    this.map.removeControl(this.routingControl);
  }

  this.routingControl = Routing.control({
    waypoints: [
      L.latLng(this.userLat, this.userLng),
      L.latLng(this.nearest.lat, this.nearest.lng)
    ],
    router: Routing.osrmv1({
      serviceUrl: 'https://router.project-osrm.org/route/v1'
    }),
    lineOptions: {
      styles: [
        {
          color: 'green',
          weight: 5
        }
      ],
      extendToWaypoints: true,
      missingRouteTolerance: 0
    },
    show: false,
    addWaypoints: false,
    routeWhileDragging: false
  })
    .on('routesfound', (e: any) => {
      const route = e.routes[0];

      // Conversion en km
      this.distanceToNearestKm = route.summary.totalDistance / 1000;
      this.cdr.markForCheck();
    })
    .addTo(this.map);
}


  //--------------------------------------------------------------------
  // Ouvrir Google Maps
  //--------------------------------------------------------------------
  openItinerary() {
    if (!this.nearest) return;
    window.open(
      `https://www.google.com/maps/dir/?api=1&destination=${this.nearest.lat},${this.nearest.lng}`,
      '_blank'
    );
  }
}
