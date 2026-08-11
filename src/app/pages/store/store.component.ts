import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { HeaderComponent } from '../../components/header/header.component';
import { SidenavComponent } from '../../components/sidenav/sidenav.component';
import { ProductGridComponent } from '../../components/product-grid/product-grid.component';
import { CartDrawerComponent } from '../../components/cart-drawer/cart-drawer.component';
import { ProductService } from '../../services/product.service';

@Component({
  selector: 'app-store',
  standalone: true,
  imports: [HeaderComponent, SidenavComponent, ProductGridComponent, CartDrawerComponent],
  templateUrl: './store.component.html',
  styleUrl: './store.component.scss',
})
export class StoreComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly productService = inject(ProductService);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  readonly cartOpen = signal(false);

  constructor() {
    this.route.paramMap.subscribe((params) => {
      this.productService.selectCategorySlug(params.get('categorySlug'));
      const category = this.productService.selectedCategory();
      const suffix = category === 'All' ? 'Online Shopping' : `${category} Products`;
      this.title.setTitle(`Ghulam Rasul Bazaar | ${suffix}`);
      this.meta.updateTag({
        name: 'description',
        content: `Shop ${category === 'All' ? 'fashion, electronics, jewelry and more' : category} at Ghulam Rasul Bazaar. Mega Shopping Sale: up to 60% off and free shipping over $50.`,
      });
    });
  }

  openCart(): void { this.cartOpen.set(true); }
  closeCart(): void { this.cartOpen.set(false); }
}
