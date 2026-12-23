import { Component, OnInit, computed, signal } from '@angular/core';

export interface ModuleLink {
  label: string;
  description: string;
  url: string;
}

export interface ModuleGroup {
  title: string;
  summary: string;
  accent: string;
  links: ModuleLink[];
}

const PUBLIC_URL = 'https://nux-1-frontend.onrender.com';

const MODULE_GROUPS: ModuleGroup[] = [
  {
    title: 'Public Websites',
    summary: 'The four visitor-facing businesses, each with its own theme.',
    accent: '#0d9488',
    links: [
      {
        label: 'Cafe',
        description: 'Brew bar menu, story and opening hours.',
        url: `${PUBLIC_URL}/cafe`,
      },
      {
        label: 'Farm',
        description: 'Growing zones, farm experiences and training.',
        url: `${PUBLIC_URL}/farm`,
      },
      {
        label: 'Fit',
        description: 'Programmes, coaches and the class timetable.',
        url: `${PUBLIC_URL}/fit`,
      },
      {
        label: 'Shop',
        description: 'Club catalogue and member pricing.',
        url: `${PUBLIC_URL}/shop`,
      },
    ],
  },
];

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  readonly publicUrl = PUBLIC_URL;
  readonly moduleGroups = signal<ModuleGroup[]>(MODULE_GROUPS);

  readonly query = signal('');

  readonly filteredGroups = computed<ModuleGroup[]>(() => {
    const term = this.query().trim().toLowerCase();
    if (!term) return this.moduleGroups();
    return this.moduleGroups()
      .map((group) => ({
        ...group,
        links: group.links.filter(
          (link) =>
            link.label.toLowerCase().includes(term) ||
            link.description.toLowerCase().includes(term),
        ),
      }))
      .filter((group) => group.links.length > 0);
  });

  readonly matchCount = computed(() =>
    this.filteredGroups().reduce((total, group) => total + group.links.length, 0),
  );

  readonly totalCount = computed(() =>
    this.moduleGroups().reduce((total, group) => total + group.links.length, 0),
  );

  constructor() {}

  ngOnInit(): void {}

  onQuery(value: string): void {
    this.query.set(value);
  }

  clearQuery(): void {
    this.query.set('');
  }
}
