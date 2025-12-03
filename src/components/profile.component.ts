import { Component, inject, computed, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DbService, ArtImage } from '../services/db.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen pt-24 px-4 pb-12 flex flex-col items-center">

      <!-- Glass Dashboard Container -->
      <div class="w-full max-w-5xl animate-fade-in-up">

        <!-- Header -->
        <div class="mb-12 text-center">
          <div class="inline-block mb-4">
            <div class="w-24 h-24 rounded-full bg-gradient-to-tr from-brand-400 to-purple-500 p-[2px]">
              <div class="w-full h-full rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center
                text-3xl font-bold text-white">
                {{ (user()?.name || '?').charAt(0) }}
              </div>
            </div>
          </div>
          <h1 class="text-5xl font-thin tracking-tight text-white mb-2">{{ user()?.name }}</h1>
          <span class="text-brand-300 uppercase tracking-[0.3em] text-xs font-medium">Verified Host</span>
        </div>

        <!-- Dashboard Grid -->
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 mb-16">

          <!-- Vision Card -->
          <div class="md:col-span-6 p-8 rounded-3xl bg-white/5 backdrop-blur-3xl border border-white/10 shadow-2xl">
            <h3 class="text-xs text-gray-400 uppercase tracking-widest mb-4">Aspiration</h3>
            <p class="text-2xl md:text-3xl font-light leading-snug text-white/90">
              "{{ user()?.vision || 'To create something timeless.' }}"
            </p>
          </div>

          <!-- Contributions -->
          <div class="md:col-span-3 p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 
            shadow-xl flex flex-col items-center justify-center">
            <span class="text-4xl font-bold text-white mb-1">{{ images().length }}</span>
            <span class="text-xs text-gray-400 uppercase tracking-widest text-center">Contributions</span>
          </div>

          <!-- Social -->
          <div class="md:col-span-3 p-6 rounded-3xl bg-white/5 backdrop-blur-xl border border-white/10 shadow-xl
            flex flex-col items-center justify-center">
            
            <div class="flex gap-4">
              @if (user()?.instagram) {
                <a [href]="'https://instagram.com/' + cleanHandle(user()?.instagram!)"
                   target="_blank"
                   class="p-3 rounded-full bg-white/5 hover:bg-pink-500 hover:text-white text-gray-400">
                   IG
                </a>
              }
              @if (user()?.tiktok) {
                <a [href]="'https://tiktok.com/@' + cleanHandle(user()?.tiktok!)"
                   target="_blank"
                   class="p-3 rounded-full bg-white/5 hover:bg-cyan-500 hover:text-white text-gray-400">
                   TT
                </a>
              }
            </div>

            <span class="text-xs text-gray-400 uppercase tracking-widest text-center mt-3">Connect</span>
          </div>
        </div>

        <!-- Gallery -->
        <div class="border-t border-white/10 pt-12">
          <h2 class="text-2xl font-light text-white mb-8">My Artifacts</h2>

          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            @for (img of images(); track img.id_image) {
              <div class="aspect-square rounded-2xl overflow-hidden relative group cursor-pointer bg-black/20"
                   (click)="imageClick.emit(img)">
                <img [src]="img.url"
                     class="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500">
                <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity
                  flex items-center justify-center">
                  <span class="text-white text-xs font-bold tracking-widest uppercase">View</span>
                </div>
              </div>
            }

            @if (images().length === 0) {
              <div class="col-span-full py-12 text-center text-gray-500 font-light">
                No artifacts uploaded yet.
              </div>
            }
          </div>
        </div>

      </div>
    </div>
  `,
  styles: [`
    .animate-fade-in-up {
      animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      opacity: 0;
      transform: translateY(20px);
    }
    @keyframes fadeInUp {
      to { opacity: 1; transform: translateY(0); }
    }
  `]
})
export class ProfileComponent {

  db = inject(DbService);
  imageClick = output<ArtImage>();

  // Usuario actual
  user = computed(() => this.db.currentUser());

  // Imágenes mezclando BD + LocalStorage
  images = signal<ArtImage[]>([]);

  constructor() {
    this.loadImages();
  }

  async loadImages() {
    const u = this.db.currentUser();
    if (!u) { 
      this.images.set([]); 
      return; 
    }

    try {
      const res = await fetch(`https://globalecuador.es/api/get_user_images.php?user_id=${u.id_creator}`);
      const serverImages = await res.json();

      if (serverImages.length > 0) {
        this.images.set(serverImages);
      } else {
        this.images.set(this.db.getImagesByCreator(u.id_creator));
      }

    } catch (e) {
      console.error("Error loading images from server:", e);
      this.images.set(this.db.getImagesByCreator(u.id_creator));
    }
  }

  cleanHandle(handle: string) {
    return handle.replace('@', '');
  }
}
