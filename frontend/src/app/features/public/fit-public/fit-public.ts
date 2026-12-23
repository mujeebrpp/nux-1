import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { FitnessProgram, PublicTrainer, WorkoutSession } from '../../../models/api.models';
import { formatDuration, formatPrice, formatSessionDate, humanise } from '../public-utils';

/**
 * NuxWell Fit — the public face of the fitness business.
 *
 * Theme: dark athletic. Near-black panels, a neon lime accent, oversized
 * condensed type and clipped corners. Structured as a timetable: programmes,
 * coaches and the next sessions.
 */
@Component({
  selector: 'app-fit-public',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './fit-public.html',
  styleUrl: './fit-public.scss',
})
export class FitPublicComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  programs: FitnessProgram[] = [];
  coaches: PublicTrainer[] = [];
  sessions: WorkoutSession[] = [];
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

  readonly pillars = [
    { label: 'Coached', value: 'Every class', note: 'Led by certified coaches, never a playlist' },
    { label: 'Small groups', value: 'Max 20', note: 'So every rep gets watched' },
    { label: 'Open floor', value: '24 hours', note: 'Members train whenever it suits them' },
  ];

  ngOnInit(): void {
    this.signedIn = this.auth.isAuthenticated();

    this.api.listPrograms({ limit: 50 }).subscribe({
      next: (res) => {
        this.programs = res.data.filter((program) => program.isActive);
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The programme schedule is taking a moment to load.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.listCoaches({ limit: 50 }).subscribe({
      next: (res) => {
        this.coaches = res.data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.cdr.markForCheck();
      },
    });

    this.api.listSessions({ limit: 50 }).subscribe({
      next: (res) => {
        this.sessions = res.data
          .filter((session) => session.status === 'SCHEDULED')
          .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The programme schedule is taking a moment to load.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  price(program: FitnessProgram): string {
    return formatPrice(program.pricePerSession, program.currency);
  }

  duration(minutes: number): string {
    return formatDuration(minutes);
  }

  when(session: WorkoutSession): string {
    return formatSessionDate(session.startTime);
  }

  level(program: FitnessProgram): string {
    return humanise(program.level);
  }

  category(program: FitnessProgram): string {
    return humanise(program.category);
  }

  humanise(value: string | null | undefined): string {
    return humanise(value);
  }

  coachName(trainerId: string): string {
    return this.coaches.find((coach) => coach.id === trainerId)?.name ?? 'NuxWell coach';
  }

  programName(programId: string): string {
    return this.programs.find((program) => program.id === programId)?.name ?? 'Session';
  }

  fillPercent(session: WorkoutSession): number {
    if (!session.capacity) return 0;
    return Math.min(100, Math.round((session.bookedCount / session.capacity) * 100));
  }

  monogram(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }
}
