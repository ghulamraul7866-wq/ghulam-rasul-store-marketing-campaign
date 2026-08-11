import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { Product } from '../models/product.model';
import { categoryToSlug, slugToCategory } from './category-slug.util';

export const ALL_CATEGORY = 'All';

interface FakeStoreProduct {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly _products = signal<Product[]>([]);
  private readonly _categories = signal<string[]>([ALL_CATEGORY]);
  private readonly _selectedCategory = signal<string>(ALL_CATEGORY);
  private readonly _searchTerm = signal<string>('');
  private readonly _loading = signal(true);
  private readonly _error = signal('');
  private loaded = false;

  readonly products = this._products.asReadonly();
  readonly categories = this._categories.asReadonly();
  readonly selectedCategory = this._selectedCategory.asReadonly();
  readonly searchTerm = this._searchTerm.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly selectedCategorySlug = computed(() => categoryToSlug(this._selectedCategory()));

  readonly visibleProducts = computed<Product[]>(() => {
    const category = this._selectedCategory();
    const term = this._searchTerm().trim().toLowerCase();

    return this._products().filter((product) => {
      const matchesCategory = category === ALL_CATEGORY || product.category === category;
      const matchesTerm =
        term.length === 0 ||
        product.name.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    });
  });

  readonly countsByCategory = computed<Record<string, number>>(() => {
    const products = this._products();
    const counts: Record<string, number> = {};
    for (const category of this._categories()) {
      counts[category] = category === ALL_CATEGORY
        ? products.length
        : products.filter((p) => p.category === category).length;
    }
    return counts;
  });

  async loadProducts(): Promise<void> {
    if (this.loaded) return;
    try {
      const [apiProducts, apiCategories] = await Promise.all([
        firstValueFrom(this.http.get<FakeStoreProduct[]>('https://fakestoreapi.com/products')),
        firstValueFrom(this.http.get<string[]>('https://fakestoreapi.com/products/categories')),
      ]);

      const products = apiProducts.map((item) => ({
        id: String(item.id),
        name: item.title,
        description: item.description,
        price: item.price,
        imageUrl: item.image,
        inStock: true,
        category: item.category,
      }));

      const categories = [
        ALL_CATEGORY,
        ...(apiCategories?.length ? apiCategories : [...new Set(products.map((p) => p.category))]),
      ];

      this._products.set(products);
      this._categories.set(categories);
      this.loaded = true;
      this._loading.set(false);
    } catch (error) {
      console.error('FakeStoreAPI loading failed', error);
      this._error.set('Products could not be loaded from the store API. Please refresh and try again.');
      this._loading.set(false);
    }
  }

  selectCategory(category: string): void {
    const categories = this._categories();
    this._selectedCategory.set(categories.includes(category) ? category : ALL_CATEGORY);
    this._searchTerm.set('');
  }

  selectCategorySlug(slug: string | null): void {
    if (!slug || slug === 'all') {
      this.selectCategory(ALL_CATEGORY);
      return;
    }
    const category = slugToCategory(slug, this._categories());
    this.selectCategory(category);
  }

  setSearchTerm(term: string): void {
    this._searchTerm.set(term);
    if (term.trim().length > 0) this._selectedCategory.set(ALL_CATEGORY);
  }

  clearSearch(): void {
    this._searchTerm.set('');
  }
}
