import { Component, signal, computed, HostListener, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar.component';
import { UploadComponent } from './components/upload.component';
import { RegisterComponent } from './components/register.component';
import { ImageModalComponent } from './components/image-modal.component';
import { ProfileComponent } from './components/profile.component';
import { DbService, ArtImage } from './services/db.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    NavbarComponent,
    UploadComponent,
    RegisterComponent,
    ImageModalComponent,
    ProfileComponent
  ],
  template: `
    @if (currentPage() === 'upload') {
      <app-navbar (routeChange)="navigate($event)"></app-navbar>
      <app-upload (goHome)="navigate('home')"></app-upload>
    } @else if (currentPage() === 'register') {
      <app-navbar (routeChange)="navigate($event)"></app-navbar>
      <div class="pt-20">
         <app-register (cancel)="navigate('home')" (success)="onRegisterSuccess()"></app-register>
      </div>
    } @else if (currentPage() === 'profile') {
      <app-navbar (routeChange)="navigate($event)"></app-navbar>
      <app-profile (imageClick)="openImage($event)"></app-profile>
      @if (selectedImage()) {
        <app-image-modal [image]="selectedImage()" (close)="closeModal()"></app-image-modal>
      }
    } @else {
      <app-navbar (routeChange)="navigate($event)"></app-navbar>
      
      <!-- Main Feed -->
      <main class="container mx-auto px-4 pb-12">
        
        <!-- Filter / Mode Bar -->
        <div class="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
           <div>
             <h1 class="text-3xl font-bold text-white mb-1">Gallery</h1>
             <p class="text-gray-400 text-sm">Curated AI Generations</p>
           </div>
           
           <!-- View Mode Toggle -->
           <div class="bg-black/30 backdrop-blur p-1 rounded-lg border border-white/10 flex gap-1">
             <button 
               (click)="viewMode.set('classic')"
               [class]="viewMode() === 'classic' ? 'bg-white/10 text-white shadow' : 'text-gray-500 hover:text-gray-300'"
               class="px-4 py-2 rounded-md text-sm font-medium transition-all">
               Classic
             </button>
             <button 
               (click)="viewMode.set('geometric')"
               [class]="viewMode() === 'geometric' ? 'bg-brand-900/50 text-brand-400 shadow border border-brand-500/30' : 'text-gray-500 hover:text-gray-300'"
               class="px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2">
               <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 2l9 4.9V17L12 22l-9-4.9V6.9L12 2z"></path></svg>
               Geometric
             </button>
           </div>
        </div>
        
        <!-- Masonry Grid Layout -->
        <div class="flex gap-4 md:gap-6 justify-center">
          @for (col of columns(); track $index) {
            <div class="flex flex-col gap-6 md:gap-8 flex-1 min-w-0">
              @for (img of col; track img.id_image) {
                
                <!-- Card Container -->
                <div 
                  class="group relative transition-all duration-500 hover:z-10"
                  [class.hover:-translate-y-2]="viewMode() === 'classic'"
                  [class.hover:scale-105]="viewMode() === 'geometric'"
                  (click)="openImage(img)">
                  
                  <!-- Image Wrapper with Clip Path -->
                  <div 
                    class="relative overflow-hidden bg-dark-800 cursor-zoom-in shadow-2xl transition-all duration-500"
                    [class.rounded-xl]="viewMode() === 'classic'"
                    [style.clip-path]="viewMode() === 'geometric' ? getGeometricShape(img.shapeVariant || 1) : 'none'">
                    
                    <!-- Image -->
                    <img 
                      [src]="img.url" 
                      class="w-full h-auto object-cover block transition-transform duration-700 group-hover:scale-110"
                      loading="lazy" 
                      [alt]="img.title">
                    
                    <!-- Gradient Overlay (Stronger in Geometric) -->
                    <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                    
                    <!-- Border Effect for Geometric -->
                    @if (viewMode() === 'geometric') {
                       <div class="absolute inset-0 border-[4px] border-white/5 pointer-events-none transition-colors group-hover:border-brand-500/30"
                       [style.clip-path]="getGeometricShape(img.shapeVariant || 1)"></div>
                    }

                    <!-- Hover Content -->
                    <div class="absolute inset-0 flex flex-col justify-end p-6 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
                      <h3 class="text-white font-bold text-lg leading-tight shadow-black drop-shadow-md">{{ img.title }}</h3>
                      <div class="flex justify-between items-center mt-2">
                        <span class="text-xs font-mono text-brand-300">{{ getCreatorName(img.id_creator) }}</span>
                      </div>
                    </div>
                  </div>

                  <!-- External Action Button -->
                  <button 
                     class="absolute top-3 right-3 z-20 bg-black/40 hover:bg-brand-500 backdrop-blur-md text-white p-2 rounded-full transition-colors opacity-0 group-hover:opacity-100 transform scale-90 group-hover:scale-100"
                     (click)="$event.stopPropagation(); toggleQuickFav(img)">
                     <svg xmlns="http://www.w3.org/2000/svg" [class]="img.isFavorite ? 'fill-white' : 'fill-none'" class="w-4 h-4" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                     </svg>
                  </button>

                </div>
              }
            </div>
          }
        </div>
        
        @if (images().length === 0) {
           <div class="text-center py-20 text-gray-500 flex flex-col items-center">
             <div class="w-16 h-16 border-2 border-gray-700 border-dashed rounded-full mb-4 animate-spin-slow"></div>
             <p>No masterpieces yet.</p>
             <p class="text-sm mt-2">Hosts can upload artwork.</p>
           </div>
        }

      </main>

      <!-- Modal -->
      @if (selectedImage()) {
        <app-image-modal [image]="selectedImage()" (close)="closeModal()"></app-image-modal>
      }
    }
  `
})
export class AppComponent implements OnInit {
  dbService = inject(DbService);
  
  currentPage = signal<'home' | 'upload' | 'register' | 'profile'>('home');
  images = signal<ArtImage[]>([]);
  selectedImage = signal<ArtImage | null>(null);
  viewMode = signal<'classic' | 'geometric'>('classic');
  
  // Masonry State
  columnCount = signal(4);
  columns = computed(() => {
    const cols: ArtImage[][] = Array.from({ length: this.columnCount() }, () => []);
    const imgs = this.images();
    
    const colHeights = new Array(this.columnCount()).fill(0);
    
    imgs.forEach(img => {
      let shortestColIndex = 0;
      for (let i = 1; i < colHeights.length; i++) {
        if (colHeights[i] < colHeights[shortestColIndex]) {
          shortestColIndex = i;
        }
      }
      
      cols[shortestColIndex].push(img);
      const ratio = img.height / img.width;
      colHeights[shortestColIndex] += ratio;
    });

    return cols;
  });

  constructor() {
    // ⚠️ Ya no llamamos a refreshImages aquí
    // porque primero hay que pedir los datos al servidor.
  }

  // 👇 AQUÍ ESTÁ EL ngOnInit
  async ngOnInit(): Promise<void> {
    // 1) ajustar columnas según el tamaño actual
    this.updateColumns(window.innerWidth);
    // 2) pedir las imágenes al servidor (get_images.php)
    await this.dbService.loadImagesFromServer();
    // 3) copiar lo que hay en el servicio a la señal local `images`
    this.refreshImages();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.updateColumns(event.target.innerWidth);
  }

  updateColumns(width: number) {
    if (width < 640) this.columnCount.set(1);
    else if (width < 1024) this.columnCount.set(2);
    else this.columnCount.set(3); 
  }

  navigate(page: string) {
    if (page === 'upload' && !this.dbService.isHost()) {
      this.currentPage.set('register');
      return;
    }

    if (page === 'home') {
       // si vuelves a home, actualizas la vista con lo que ya hay en memoria
       this.refreshImages();
       this.currentPage.set('home');
    } else if (page === 'register') {
       this.currentPage.set('register');
    } else if (page === 'profile') {
      if(!this.dbService.isHost()) {
        this.currentPage.set('home');
        return;
      }
      this.currentPage.set('profile');
    } else {
       this.currentPage.set('upload');
    }
  }

  onRegisterSuccess() {
    this.navigate('upload');
  }

  refreshImages() {
    this.images.set(this.dbService.getAllImages());
  }

  getCreatorName(id: string): string {
    const c = this.dbService.getCreatorById(id);
    return c ? c.name : 'Unknown';
  }

  openImage(img: ArtImage) {
    this.selectedImage.set(img);
  }

  closeModal() {
    this.selectedImage.set(null);
    this.refreshImages();
  }

  toggleQuickFav(img: ArtImage) {
    this.dbService.toggleFavorite(img.id_image);
    this.refreshImages();
  }

  // --- Geometric Visuals ---
  getGeometricShape(variant: number): string {
    const v = variant % 6;
    switch(v) {
      case 0:
        return 'polygon(0 0, 100% 0, 100% calc(100% - 30px), calc(100% - 30px) 100%, 0 100%)';
      case 1:
        return 'polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)';
      case 2:
        return 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)';
      case 3:
        return 'polygon(0 0, 100% 0, 85% 100%, 15% 100%)';
      case 4:
        return 'polygon(50% 0, 100% 50%, 50% 100%, 0 50%)';
      case 5:
        return 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)';
      default:
        return 'none';
    }
  }
}
