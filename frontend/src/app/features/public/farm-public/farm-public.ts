import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { FarmExperience, FarmZone, TrainingProgram } from '../../../models/api.models';
import { formatDuration, formatPrice, humanise } from '../public-utils';

/**
 * NuxWell Farm — the public face of the farm business.
 *
 * Theme: organic. Deep leaf green, sand paper, clay accents and layered
 * landscape shapes. Content is arranged as a visitor guide: what grows, what
 * you can do, and how to visit.
 */
@Component({
  selector: 'app-farm-public',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './farm-public.html',
  styleUrl: './farm-public.scss',
})
export class FarmPublicComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  zones: FarmZone[] = [];
  experiences: FarmExperience[] = [];
  programs: TrainingProgram[] = [];
  loading = true;
  errorMsg = '';
  heroFailed = false;
  signedIn = false;

  /**
   * Optional hero photograph. Left null so the page renders its own CSS art
   * without a broken image request; point it at a file under /images to swap
   * the artwork for a photo.
   */
  readonly heroImage: string | null = null;

  readonly promises = [
    {
      title: 'Harvested the same day',
      text: 'Beds are picked in the morning and reach the cafe kitchen by noon.',
      icon: 'M4 20c0-8 4-13 9-16 0 9-3 13-9 16zM4 20c1-5 4-9 8-11',
    },
    {
      title: 'Grown without chemicals',
      text: 'Soil is fed with compost and the farm uses no synthetic pesticides.',
      icon: 'M12 21V9M12 9c0-3 2-5 5-5 0 3-2 5-5 5zM12 13c0-2.5-1.6-4.2-4-4.2 0 2.5 1.6 4.2 4 4.2z',
    },
    {
      title: 'Open for visitors',
      text: 'Walk the beds, meet the team and take a class with our growers.',
      icon: 'M3 20h18M6 20V9l6-5 6 5v11M10 20v-6h4v6',
    },
  ];

  readonly steps = [
    { n: '01', title: 'Choose a walk', text: 'Pick a guided route through the ginger or leafy greens beds.' },
    { n: '02', title: 'Harvest & taste', text: 'Pick what is ripe and taste it raw, straight from the bed.' },
    { n: '03', title: 'Cook it together', text: 'Finish in the farm kitchen with the seasonal produce of the day.' },
  ];

  ngOnInit(): void {
    this.signedIn = this.auth.isAuthenticated();

    this.api.listZones({ limit: 50 }).subscribe({
      next: (res) => {
        this.zones = res.data.filter((zone) => zone.isActive);
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The farm guide is taking a moment to load. Please try again shortly.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.listExperiences({ limit: 50 }).subscribe({
      next: (res) => {
        this.experiences = res.data.filter((item) => item.isActive);
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The farm guide is taking a moment to load. Please try again shortly.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.listTrainingPrograms({ limit: 50 }).subscribe({
      next: (res) => {
        this.programs = res.data.filter((item) => item.isActive);
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The farm guide is taking a moment to load. Please try again shortly.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  price(experience: FarmExperience | TrainingProgram): string {
    return formatPrice(experience.pricePerPerson, experience.currency);
  }

  duration(minutes: number): string {
    return formatDuration(minutes);
  }

  zoneLabel(zone: FarmZone): string {
    return humanise(zone.category);
  }

  humanise(value: string | null | undefined): string {
    return humanise(value);
  }
}
