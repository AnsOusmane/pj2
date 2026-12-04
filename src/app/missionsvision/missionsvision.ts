import { ChangeDetectionStrategy, Component } from '@angular/core';

interface Mission {
  titre: string;
  texte: string;
  image: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-missionsvision',
  standalone: true,
  template: `
  <section class="w-full bg-gradient-to-b from-green-50 to-white pb-8 sm:pb-12">

    <!-- Photo de couverture + Titre (bord à bord dans la modale) -->
    <div class="relative w-full h-52 sm:h-64 md:h-80 lg:h-[26rem] flex items-center justify-center overflow-hidden rounded-b-3xl">
      <img src="assets/illustrations/mission1.webp" alt="" class="absolute inset-0 w-full h-full object-cover brightness-75">
      <div class="relative text-center text-white px-4 animate-fade-in">
        <h1 class="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold drop-shadow-xl">SEN-CSU</h1>
        <p class="text-lg sm:text-2xl md:text-3xl mt-2 sm:mt-4 font-semibold drop-shadow">Vision & Missions</p>
      </div>
    </div>

    <!-- Vision -->
    <div class="relative z-10 w-full px-4 sm:px-6 lg:px-8 -mt-10 sm:-mt-14 md:-mt-20 mb-10 sm:mb-14 animate-slide-up">
      <div class="max-w-[64rem] mx-auto bg-white rounded-2xl shadow-2xl p-5 sm:p-8 md:p-10
                  md:hover:scale-[1.02] transition-transform duration-500">
        <h2 class="text-xl sm:text-2xl md:text-3xl font-semibold text-green-700 mb-3 sm:mb-4">La vision de la SEN-CSU</h2>
        <p class="text-gray-700 leading-relaxed text-sm sm:text-base md:text-lg">
          Garantir à chaque citoyen, sans distinction de revenu ou de lieu de résidence, un accès équitable à des services
          de santé de qualité. La SEN-CSU ambitionne de faire du Sénégal un pays où l’assurance maladie universelle est une
          réalité, assurant une protection sociale renforcée et une prise en charge médicale accessible à tous, y compris
          pour les soins essentiels et coûteux comme la césarienne gratuite, la dialyse gratuite et d’autres formes
          d’assistance médicale.
        </p>
      </div>
    </div>

    <!-- Missions -->
    <div class="w-full max-w-[64rem] mx-auto px-4 sm:px-6 lg:px-8">
      <h2 class="text-2xl sm:text-3xl md:text-4xl font-semibold text-green-700 mb-6 sm:mb-10 text-center animate-fade-in">
        Missions de la SEN-CSU
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
        <!-- 4 premières missions : image au-dessus (mobile / tablette), à gauche (desktop) -->
        @for (m of missions; track m.titre; let i = $index) {
          <article class="bg-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg border border-green-100
                          flex flex-col lg:flex-row items-start gap-4 lg:gap-5
                          hover:shadow-2xl transition-shadow duration-300 animate-slide-up"
                   [style.animation-delay.s]="0.1 * (i + 1)">
            <img [src]="m.image" [alt]="m.titre" loading="lazy"
                 class="w-full h-44 sm:h-40 lg:h-44 lg:w-2/5 object-cover rounded-xl flex-shrink-0">
            <div class="flex-1 min-w-0">
              <h3 class="text-lg sm:text-xl lg:text-2xl font-semibold text-green-700 mb-2 lg:mb-3">{{ m.titre }}</h3>
              <p class="text-sm sm:text-base text-gray-700 leading-relaxed">{{ m.texte }}</p>
            </div>
          </article>
        }

        <!-- 2 dernières missions : pleine largeur, image à gauche dès la tablette -->
        @for (m of missionsLarges; track m.titre; let i = $index) {
          <article class="sm:col-span-2 bg-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-lg border border-green-100
                          flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-5
                          hover:shadow-2xl transition-shadow duration-300 animate-slide-up"
                   [style.animation-delay.s]="0.1 * (i + 5)">
            <img [src]="m.image" [alt]="m.titre" loading="lazy"
                 class="w-full h-44 sm:w-40 sm:h-40 lg:w-44 lg:h-44 object-cover rounded-xl flex-shrink-0">
            <div class="flex-1 min-w-0">
              <h3 class="text-lg sm:text-xl lg:text-2xl font-semibold text-green-700 mb-2 lg:mb-3">{{ m.titre }}</h3>
              <p class="text-sm sm:text-base text-gray-700 leading-relaxed">{{ m.texte }}</p>
            </div>
          </article>
        }
      </div>
    </div>

  </section>
  `,
  styles: [`
    .animate-fade-in { animation: fadeIn 1s ease-out both; }
    .animate-slide-up { animation: slideUp 1s ease-out both; }

    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
  `]
})
export class MissionsvisionComponent {
  readonly missions: Mission[] = [
    {
      titre: "Renforcer l'offre de soins",
      texte: "Garantir des services de santé disponibles, accessibles et de qualité sur l'ensemble du territoire national.",
      image: 'assets/illustrations/mission5.webp',
    },
    {
      titre: 'Rendre la demande de soins solvable',
      texte: "Faciliter l'accès aux prestations médicales grâce à des mécanismes de protection sociale adaptés.",
      image: 'assets/illustrations/mission2.webp',
    },
    {
      titre: "Étendre l'affiliation",
      texte: "Étendre l’assurance maladie à l’ensemble de la population, en ciblant les ménages vulnérables, les communautés rurales et le secteur informel.",
      image: 'assets/illustrations/mission3.webp',
    },
    {
      titre: "Assurer l'équité d'accès",
      texte: 'Garantir des prestations identiques pour tous, notamment pour les populations vulnérables.',
      image: 'assets/illustrations/mission4.webp',
    },
  ];

  readonly missionsLarges: Mission[] = [
    {
      titre: 'Développer l’assistance médicale gratuite',
      texte: "Mettre en œuvre des dispositifs de prise en charge intégrale pour les actes essentiels comme la césarienne, la dialyse et d’autres interventions prioritaires.",
      image: 'assets/illustrations/mission5.webp',
    },
    {
      titre: 'Promouvoir un financement durable',
      texte: 'Mettre en place un système solidaire basé sur la mutualisation pour réduire les barrières financières.',
      image: 'assets/illustrations/mission6.webp',
    },
  ];
}
