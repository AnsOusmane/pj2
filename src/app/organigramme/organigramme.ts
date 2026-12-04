import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EnRedactionComponent } from '../shared/en-redaction/en-redaction';

interface Membre {
  nom: string;
  poste: string;
  photo: string;
  bio: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-organigramme',
  standalone: true,
  imports: [CommonModule, EnRedactionComponent],
  templateUrl: './organigramme.html',
  styleUrls: ['./organigramme.css']
})
export class OrganigrammeComponent {
  /** Fermeture demandée (bouton « J'ai compris » de la section en rédaction). */
  readonly close = output<void>();

  membres: Membre[] = [
    { nom: 'Dr Séga Gueye', poste: 'Directeur Général de la SEN-CSU', photo: 'assets/team/1.webp', bio: 'Directeur général depuis 2024...' },
    { nom: 'Matar Traoré', poste: 'Secrétaire Général', photo: 'assets/team/2.webp', bio: 'Secrétaire générale...' },
    { nom: 'Samba Diop', poste: 'RH', photo: 'assets/avatar.svg', bio: 'Directeur des...' },
    { nom: 'Mor Fall', poste: 'Audit', photo: 'assets/avatar.svg', bio: 'Directeur de l...' },
  ];

  currentIndex = 0;

  get currentMembre(): Membre {
    return this.membres[this.currentIndex];
  }

  next() {
    this.currentIndex = (this.currentIndex + 1) % this.membres.length;
  }

  prev() {
    this.currentIndex = (this.currentIndex - 1 + this.membres.length) % this.membres.length;
  }
}
