import { describe, it, expect } from '@jest/globals';
import { HomeComponent } from './home';

describe('HomeComponent', () => {
  let component: HomeComponent;

  beforeEach(() => {
    component = new HomeComponent();
  });

  it('exposes the public URL', () => {
    expect(component.publicUrl).toBe('https://nux-1-frontend.onrender.com');
  });

  it('lists only the four public business groups', () => {
    expect(component.moduleGroups().map((group) => group.title)).toEqual([
      'Public Websites',
    ]);
  });

  it('links to cafe, farm, fit and shop with external URLs', () => {
    const links = component.moduleGroups().flatMap((group) => group.links);
    expect(links.map((link) => link.label)).toEqual(['Cafe', 'Farm', 'Fit', 'Shop']);
    expect(links.map((link) => link.url)).toEqual([
      'https://nux-1-frontend.onrender.com/cafe',
      'https://nux-1-frontend.onrender.com/farm',
      'https://nux-1-frontend.onrender.com/fit',
      'https://nux-1-frontend.onrender.com/shop',
    ]);
  });

  describe('page filter', () => {
    it('shows every group when the query is empty', () => {
      expect(component.filteredGroups()).toHaveLength(1);
      expect(component.matchCount()).toBe(component.totalCount());
      expect(component.totalCount()).toBe(4);
    });

    it('filters by label and description', () => {
      component.onQuery('cafe');
      expect(component.filteredGroups()[0].links.map((l) => l.label)).toEqual(['Cafe']);
      expect(component.matchCount()).toBe(1);

      component.onQuery('farm');
      expect(component.filteredGroups()[0].links.map((l) => l.label)).toEqual(['Farm']);

      component.onQuery('catalogue');
      expect(component.filteredGroups()[0].links.map((l) => l.label)).toEqual(['Shop']);
    });

    it('drops groups with no matching link', () => {
      component.onQuery('zzzz');
      expect(component.filteredGroups()).toHaveLength(0);
      expect(component.matchCount()).toBe(0);
    });

    it('restores the full directory when the query is cleared', () => {
      component.onQuery('cafe');
      component.clearQuery();
      expect(component.query()).toBe('');
      expect(component.filteredGroups()).toHaveLength(1);
      expect(component.matchCount()).toBe(4);
    });
  });
});
